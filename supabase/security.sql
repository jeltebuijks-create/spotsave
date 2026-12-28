-- Apply after schema.sql. Safe to repeat on the SpotSave schema.
begin;
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.direct_messages enable row level security;
alter table public.shared_maps enable row level security;
alter table public.shared_map_members enable row level security;
alter table public.shared_map_places enable row level security;
alter table public.shared_map_ideas enable row level security;
revoke all on public.profiles, public.friendships, public.posts, public.post_comments,
 public.post_likes, public.direct_messages, public.shared_maps, public.shared_map_members,
 public.shared_map_places, public.shared_map_ideas from public, anon, authenticated;
grant select on public.profiles, public.friendships, public.posts, public.post_comments,
 public.post_likes, public.direct_messages, public.shared_maps, public.shared_map_members,
 public.shared_map_places, public.shared_map_ideas to authenticated;
grant delete on public.friendships, public.posts, public.post_comments, public.post_likes,
 public.shared_maps, public.shared_map_members, public.shared_map_places, public.shared_map_ideas to authenticated;
grant insert (id,username,display_name,account_visibility,app_theme,updated_at),
 update (id,username,display_name,account_visibility,app_theme,updated_at) on public.profiles to authenticated;
grant insert (requester_id,addressee_id,status),update (status) on public.friendships to authenticated;
grant insert (id,author_id,place_name,place_address,latitude,longitude,caption,photo_path) on public.posts to authenticated;
grant insert (post_id,author_id,body) on public.post_comments to authenticated;
grant insert (post_id,user_id) on public.post_likes to authenticated;
grant insert (sender_id,recipient_id,body) on public.direct_messages to authenticated;
grant insert (owner_id,name),update (name) on public.shared_maps to authenticated;
grant insert (map_id,user_id,added_by) on public.shared_map_members to authenticated;
grant insert (id,map_id,added_by,place_name,place_address,latitude,longitude,caption,photo_path) on public.shared_map_places to authenticated;
grant insert (map_id,author_id,body) on public.shared_map_ideas to authenticated;
revoke execute on function public.create_spotsave_profile(),public.add_shared_map_owner(),
 public.keep_friendship_members_unchanged() from public,anon,authenticated;

-- Ignore client timestamps, including during PostgREST profile upserts.
create or replace function public.stamp_spotsave_update() returns trigger
language plpgsql set search_path='' as $$
begin
  new.updated_at=now();
  return new;
end $$;
revoke execute on function public.stamp_spotsave_update() from public,anon,authenticated;
drop trigger if exists spotsave_profile_stamp on public.profiles;
create trigger spotsave_profile_stamp before insert or update on public.profiles
 for each row execute function public.stamp_spotsave_update();
drop trigger if exists spotsave_map_stamp on public.shared_maps;
create trigger spotsave_map_stamp before update on public.shared_maps
 for each row execute function public.stamp_spotsave_update();

-- NOT VALID keeps legacy rows untouched while checking new writes.
alter table public.profiles drop constraint if exists spotsave_name_length,
 add constraint spotsave_name_length check (char_length(btrim(display_name)) between 1 and 60) not valid;
alter table public.posts drop constraint if exists spotsave_post_input,
 add constraint spotsave_post_input check (btrim(place_name)<>'' and char_length(place_address)<=300) not valid;
alter table public.shared_map_places drop constraint if exists spotsave_place_input,
 add constraint spotsave_place_input check (btrim(place_name)<>'') not valid;
alter table public.shared_maps drop constraint if exists spotsave_map_input,
 add constraint spotsave_map_input check (btrim(name)<>'') not valid;
alter table public.direct_messages drop constraint if exists spotsave_dm_input,
 add constraint spotsave_dm_input check (btrim(body)<>'') not valid;
alter table public.post_comments drop constraint if exists spotsave_comment_input,
 add constraint spotsave_comment_input check (btrim(body)<>'') not valid;
alter table public.shared_map_ideas drop constraint if exists spotsave_idea_input,
 add constraint spotsave_idea_input check (btrim(body)<>'') not valid;

create or replace function public.create_spotsave_profile()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,username,display_name)
  values(new.id,'user_'||substr(replace(new.id::text,'-',''),1,18),
    left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'SpotSave'),60))
  on conflict (id) do nothing;
  return new;
end $$;

-- The photo path must refer to this record and uploader.
alter policy "Users can share their own places" on public.posts
 with check (author_id=(select auth.uid()) and (photo_path is null or
 photo_path in (author_id||'/'||id||'.jpg',author_id||'/'||id||'.png',author_id||'/'||id||'.webp')));
alter policy "Members can add shared map places" on public.shared_map_places
 with check (added_by=(select auth.uid()) and public.is_shared_map_member(map_id) and
 (photo_path is null or photo_path in (map_id||'/'||added_by||'/'||id||'.jpg',
 map_id||'/'||added_by||'/'||id||'.png',map_id||'/'||added_by||'/'||id||'.webp')));
alter policy "Authors and map owners can remove shared map places" on public.shared_map_places
 using (public.is_shared_map_member(map_id) and (added_by=(select auth.uid()) or public.is_shared_map_owner(map_id)));
alter policy "Authors and map owners can remove shared map ideas" on public.shared_map_ideas
 using (public.is_shared_map_member(map_id) and (author_id=(select auth.uid()) or public.is_shared_map_owner(map_id)));
update storage.buckets set public=false,file_size_limit=20971520,
 allowed_mime_types=array['image/jpeg','image/png','image/webp']
 where id in ('feed-photos','shared-map-photos');
alter policy "Owners can upload feed photos" on storage.objects
 with check (bucket_id='feed-photos' and (storage.foldername(name))[1]=(select auth.uid())::text
 and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](jpg|png|webp)$');
alter policy "Members can upload shared map photos" on storage.objects
 with check (bucket_id='shared-map-photos' and (storage.foldername(name))[2]=(select auth.uid())::text
 and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}[.](jpg|png|webp)$'
 and public.is_shared_map_member(((storage.foldername(name))[1])::uuid));
commit;
