-- Apply after schema.sql and privacy.sql. No data backfill needed.
begin;
create table if not exists public.social_options (
 user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
 requests boolean not null default true,
 share_feed boolean not null default true,
 activity boolean not null default true,
 muted text[] not null default '{}' check(muted <@ array['request','accepted','like','comment','reply','place','map','message'])
);
create table if not exists public.hidden_maps (
 user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
 map_id uuid references public.shared_maps on delete cascade,primary key(user_id,map_id)
);
create table if not exists public.inbox (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles on delete cascade,
 actor uuid not null references public.profiles on delete cascade,
 kind text not null, target uuid not null, detail uuid,
 seen boolean not null default false,created_at timestamptz not null default now()
);
create index if not exists inbox_owner_date on public.inbox(user_id,created_at desc);
create index if not exists inbox_actor on public.inbox(actor);
create index if not exists hidden_maps_map on public.hidden_maps(map_id);
alter table public.social_options enable row level security;
alter table public.hidden_maps enable row level security;
alter table public.inbox enable row level security;
revoke all on public.social_options,public.hidden_maps,public.inbox from public,anon,authenticated;
grant select,insert,update on public.social_options to authenticated;
grant select,insert,delete on public.hidden_maps to authenticated;
grant select,delete,update(seen) on public.inbox to authenticated;
drop policy if exists self on public.social_options;
create policy self on public.social_options to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists self on public.hidden_maps;
create policy self on public.hidden_maps to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid() and public.is_shared_map_member(map_id));

alter table public.posts add column if not exists direct_to uuid references public.profiles(id) on delete cascade;
create index if not exists posts_direct_recipient on public.posts(direct_to);
grant insert(direct_to) on public.posts to authenticated;
alter table public.post_comments add column if not exists parent_id uuid references public.post_comments(id) on delete set null;
create index if not exists comment_parent on public.post_comments(parent_id);
grant insert(parent_id),update(body) on public.post_comments to authenticated;

create or replace function public.social_allowed(person uuid,setting text) returns boolean language sql stable security definer set search_path='' as $$
 select public.can_interact(person) and not exists(
 select from public.social_options o where o.user_id=person and
 case setting when 'request' then not requests when 'feed' then not share_feed else not activity end)
$$;
create or replace function public.visible_post(pid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.posts p where p.id=pid and public.can_interact(p.author_id) and
 (p.author_id=auth.uid() or (public.is_spotsave_friend(p.author_id) and
 (p.direct_to=auth.uid() or (p.direct_to is null and public.social_allowed(p.author_id,'feed'))))))
$$;
create or replace function public.can_read_spotsave_photo(object_name text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.posts p where p.photo_path=object_name and public.visible_post(p.id))
$$;
revoke all on function public.visible_post(uuid),public.social_allowed(uuid,text) from public,anon;
grant execute on function public.visible_post(uuid),public.social_allowed(uuid,text) to authenticated;
drop policy if exists audience on public.posts;
create policy audience on public.posts as restrictive for select to authenticated using(public.visible_post(id));
drop policy if exists valid_post_recipient on public.posts;
create policy valid_post_recipient on public.posts as restrictive for insert to authenticated with check(
 direct_to is null or (public.is_spotsave_friend(direct_to) and public.can_interact(direct_to)));
drop policy if exists accepts_requests on public.friendships;
create policy accepts_requests on public.friendships as restrictive for insert to authenticated with check(public.social_allowed(addressee_id,'request'));
drop policy if exists reactions on public.post_likes;
create policy reactions on public.post_likes as restrictive for select to authenticated using(user_id=auth.uid() or public.social_allowed(user_id,'activity'));
drop policy if exists reactions on public.post_comments;
create policy reactions on public.post_comments as restrictive for select to authenticated using(author_id=auth.uid() or public.social_allowed(author_id,'activity'));
drop policy if exists edit_own on public.post_comments;
create policy edit_own on public.post_comments for update to authenticated using(author_id=auth.uid() and public.visible_post(post_id)) with check(author_id=auth.uid() and public.visible_post(post_id));
create or replace function public.validate_reply() returns trigger language plpgsql set search_path='' as $$
begin
 if new.parent_id is not null and not exists(select from public.post_comments where id=new.parent_id and post_id=new.post_id) then
 raise exception 'Unknown parent';end if;
 return new;
end $$;
drop trigger if exists validate_reply on public.post_comments;
create trigger validate_reply before insert on public.post_comments for each row execute function public.validate_reply();

drop policy if exists self on public.inbox;
create policy self on public.inbox to authenticated using(user_id=auth.uid() and public.can_interact(actor) and
 case when kind in ('place','comment','reply','like') then public.visible_post(target)
 and (kind='place' or public.social_allowed(actor,'activity'))
 when kind='map' then public.is_shared_map_member(target)
 when kind in ('request','accepted') then exists(select from public.friendships f where f.id=target and (kind='accepted' or f.status='pending'))
 else public.is_spotsave_friend(actor) end);
create or replace function public.send_notice(recipient uuid, who uuid, event_kind text, ref uuid, item uuid default null)
returns void language sql security definer set search_path='' as $$
 insert into public.inbox(user_id,actor,kind,target,detail)
 select recipient,who,event_kind,ref,item where recipient<>who
 and not exists(select from public.social_options where user_id=recipient and event_kind=any(muted))
 and not exists(select from public.safety_blocks where (blocker=recipient and blocked=who) or (blocker=who and blocked=recipient))
 and (event_kind<>'map' or not exists(select from public.hidden_maps where user_id=recipient and map_id=ref))
$$;
create or replace function public.spotsave_notice() returns trigger language plpgsql security definer set search_path='' as $$
declare person uuid; author uuid; subject uuid; action text;
begin
 case tg_table_name
 when 'friendships' then
  if new.status='pending' then perform public.send_notice(new.addressee_id,new.requester_id,'request',new.id);
  else perform public.send_notice(new.requester_id,new.addressee_id,'accepted',new.id);end if;
 when 'posts' then
  if new.direct_to is not null then perform public.send_notice(new.direct_to,new.author_id,'place',new.id);
  elsif public.social_allowed(new.author_id,'feed') then
   for person in select case when requester_id=new.author_id then addressee_id else requester_id end from public.friendships where status='accepted' and new.author_id in (requester_id,addressee_id)
   loop perform public.send_notice(person,new.author_id,'place',new.id);end loop;
  end if;
 when 'direct_messages' then perform public.send_notice(new.recipient_id,new.sender_id,'message',new.sender_id);
 when 'post_likes','post_comments' then
  select author_id into author from public.posts where id=new.post_id;
  if tg_table_name='post_likes' then perform public.send_notice(author,new.user_id,'like',new.post_id);
  else
   if new.parent_id is not null then select author_id into person from public.post_comments where id=new.parent_id;
    perform public.send_notice(person,new.author_id,'reply',new.post_id,new.id);end if;
   if author is distinct from person then perform public.send_notice(author,new.author_id,'comment',new.post_id,new.id);end if;
  end if;
 when 'shared_map_members' then perform public.send_notice(new.user_id,new.added_by,'map',new.map_id);
 when 'shared_map_places','shared_map_ideas' then
  if tg_table_name='shared_map_places' then subject:=new.added_by;else subject:=new.author_id;end if;
  for person in select user_id from public.shared_map_members where map_id=new.map_id loop
   perform public.send_notice(person,subject,'map',new.map_id,new.id);
  end loop;
 end case;
 return new;
end $$;
revoke all on function public.send_notice(uuid,uuid,text,uuid,uuid),public.spotsave_notice(),public.validate_reply() from public,anon,authenticated;
drop trigger if exists spotsave_notice on public.friendships;
create trigger spotsave_notice after insert or update of status on public.friendships for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.posts;
create trigger spotsave_notice after insert on public.posts for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.post_likes;
create trigger spotsave_notice after insert on public.post_likes for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.post_comments;
create trigger spotsave_notice after insert on public.post_comments for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.direct_messages;
create trigger spotsave_notice after insert on public.direct_messages for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.shared_map_members;
create trigger spotsave_notice after insert on public.shared_map_members for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.shared_map_places;
create trigger spotsave_notice after insert on public.shared_map_places for each row execute function public.spotsave_notice();
drop trigger if exists spotsave_notice on public.shared_map_ideas;
create trigger spotsave_notice after insert on public.shared_map_ideas for each row execute function public.spotsave_notice();
-- Include received direct posts in the server-only cleanup inventory.
create or replace function public.account_files(account_id uuid) returns table(bucket text,path text)
language sql stable security definer set search_path='' as $$
 select o.bucket_id,o.name from storage.objects o where
 (o.bucket_id='feed-photos' and (split_part(o.name,'/',1)=account_id::text or exists(select from public.posts p where p.direct_to=account_id and p.photo_path=o.name and split_part(o.name,'/',1)=p.author_id::text)))
 or (o.bucket_id='shared-map-photos' and (split_part(o.name,'/',2)=account_id::text or exists(
 select 1 from public.shared_maps m where m.owner_id=account_id and m.id::text=split_part(o.name,'/',1))))
 order by 1,2 limit 100
$$;
revoke all on function public.account_files(uuid) from public,anon,authenticated;
grant execute on function public.account_files(uuid) to service_role;
do $$
declare tab text;
begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  if not exists(select from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='inbox') then
    alter publication supabase_realtime add table public.inbox;
  end if;
  foreach tab in array array['friendships','posts','post_comments','post_likes','direct_messages','shared_maps'] loop
    if not exists(select from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=tab) then
      execute format('alter publication supabase_realtime add table public.%I',tab);
    end if;
  end loop;
 end if;
end $$;
commit;
