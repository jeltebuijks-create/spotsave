-- After chat.sql. All conversation queries run with the signed-in user's RLS.
begin;
alter table public.shared_maps add column if not exists icon text not null default '📍';
alter table public.shared_maps add column if not exists avatar_path text;
grant update (name,icon,avatar_path) on public.shared_maps to authenticated;
create or replace function public.can_read_shared_map_photo_storage(object_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.shared_map_places p
    where p.photo_path = object_name and public.is_shared_map_member(p.map_id)
  ) or exists (
    select 1 from public.shared_maps m
    where m.avatar_path = object_name and public.is_shared_map_member(m.id)
  );
$$;
create table if not exists public.chat_images(
 id uuid primary key default gen_random_uuid(),
 dm uuid unique references public.direct_messages on delete cascade,
 idea uuid unique references public.shared_map_ideas on delete cascade,
 jpeg text not null check(length(jpeg) between 32 and 550000 and left(jpeg,4)='/9j/' and jpeg !~ '[^a-zA-Z0-9+/=]' and right(encode(decode(jpeg,'base64'),'hex'),4)='ffd9'),
 check(num_nonnulls(dm,idea)=1)
);
create table if not exists public.friend_cards(
 user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
 avatar text check(length(avatar) between 32 and 200000 and left(avatar,4)='/9j/' and avatar !~ '[^a-zA-Z0-9+/=]'),
 presence boolean not null default false,
 active_at timestamptz
);
create table if not exists public.chat_reads(
 reader uuid default auth.uid() references public.profiles on delete cascade,
 peer uuid references public.profiles on delete cascade,
 room uuid references public.shared_maps on delete cascade,
 seen_at timestamptz not null default now(),
 check(num_nonnulls(peer,room)=1),unique(reader,peer),unique(reader,room)
);
alter table public.chat_images enable row level security;
alter table public.friend_cards enable row level security;
alter table public.chat_reads enable row level security;
revoke all on public.chat_images,public.friend_cards,public.chat_reads from public,anon,authenticated;
grant select,insert(dm,idea,jpeg) on public.chat_images to authenticated;
grant select, insert(user_id,avatar,presence),update(user_id,avatar,presence) on public.friend_cards to authenticated;
grant select,insert(reader,peer,room,seen_at),update(reader,peer,room,seen_at) on public.chat_reads to authenticated;
drop policy if exists view_image on public.chat_images;
create policy view_image on public.chat_images for select to authenticated using(
 exists(select from public.direct_messages m where m.id=dm) or exists(select from public.shared_map_ideas m where m.id=idea));
drop policy if exists send_image on public.chat_images;
create policy send_image on public.chat_images for insert to authenticated with check(
 exists(select from public.direct_messages m where m.id=dm and m.sender_id=auth.uid() and m.created_at=now() and not m.heart)
 or exists(select from public.shared_map_ideas m where m.id=idea and m.author_id=auth.uid() and m.created_at=now() and m.chat and not m.heart));
drop policy if exists own_card on public.friend_cards;
create policy own_card on public.friend_cards to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists view_card on public.friend_cards;
create policy view_card on public.friend_cards for select to authenticated using(public.is_spotsave_friend(user_id) and public.can_interact(user_id));
drop policy if exists own_reads on public.chat_reads;
create policy own_reads on public.chat_reads to authenticated using(reader=auth.uid()) with check(reader=auth.uid() and seen_at<=now() and
 ((peer is not null and public.is_spotsave_friend(peer) and public.can_interact(peer)) or (room is not null and public.is_shared_map_member(room))));
create or replace function public.chat_photo(destination uuid,is_room boolean,picture text,parent uuid default null,spot uuid default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare mid uuid;
begin
 if is_room then
  insert into public.shared_map_ideas(map_id,author_id,body,chat,reply_id,place_ref)
  values(destination,auth.uid(),'📷',true,parent,spot) returning id into mid;
  insert into public.chat_images(idea,jpeg) values(mid,picture);
 else
  insert into public.direct_messages(sender_id,recipient_id,body,reply_id)
  values(auth.uid(),destination,'📷',parent) returning id into mid;
  insert into public.chat_images(dm,jpeg) values(mid,picture);
 end if;
 return mid;
end $$;
create or replace function public.clear_online_status() returns trigger language plpgsql set search_path='' as $$
begin
 if not new.presence then new.active_at=null;end if;
 return new;
end $$;
revoke all on function public.clear_online_status() from public,anon,authenticated;
drop trigger if exists clear_online_status on public.friend_cards;
create trigger clear_online_status before update of presence on public.friend_cards for each row execute function public.clear_online_status();
create or replace function public.chat_presence(online boolean)
returns void language sql security definer set search_path='' as $$
 update public.friend_cards set active_at=case when online and presence then now() else null end where user_id=auth.uid()
$$;
create or replace function public.read_chat(destination uuid,is_room boolean,until_time timestamptz)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if is_room then
 insert into public.chat_reads(room,seen_at) values(destination,least(until_time,now()))
 on conflict(reader,room) do update set seen_at=greatest(chat_reads.seen_at,excluded.seen_at);
 else
 insert into public.chat_reads(peer,seen_at) values(destination,least(until_time,now()))
 on conflict(reader,peer) do update set seen_at=greatest(chat_reads.seen_at,excluded.seen_at);
 end if;
 update public.inbox n set seen=true
 where n.user_id=auth.uid() and not n.seen and n.created_at<=least(until_time,now()) and
 ((is_room and n.kind='map' and n.target=destination)
 or (not is_room and n.kind='message' and n.actor=destination)
 or (not is_room and n.kind in ('place','comment','reply','like') and exists(
   select from public.posts p where p.id=n.target and
    ((p.author_id=destination and p.direct_to=auth.uid()) or (p.direct_to=destination and p.author_id=auth.uid())))));
end $$;
create or replace function public.chat_overview()
returns table(destination uuid,is_room boolean,preview text,last_at timestamptz,unread bigint)
language sql stable security invoker set search_path='' as $$
 with private_posts as (
  select id,case when author_id=auth.uid() then direct_to else author_id end dest,author_id,place_name,created_at
  from public.posts where direct_to is not null
 ), events(dest,grp,actor,txt,at_time) as (
  select case when sender_id=auth.uid() then recipient_id else sender_id end,false,sender_id,left(body,90),created_at from public.direct_messages
  union all select map_id,true,author_id,left(body,90),created_at from public.shared_map_ideas
  union all select map_id,true,added_by,'⌖ '||place_name,created_at from public.shared_map_places
  union all select dest,false,author_id,'⌖ '||place_name,created_at from private_posts
  union all select p.dest,false,c.author_id,left(c.body,90),c.created_at from public.post_comments c join private_posts p on p.id=c.post_id
  union all select p.dest,false,l.user_id,'♥ '||p.place_name,l.created_at from public.post_likes l join private_posts p on p.id=l.post_id
 )
 select distinct on(e.grp,e.dest) e.dest,e.grp,e.txt,e.at_time,
 count(*) filter(where e.actor<>auth.uid() and e.at_time>coalesce(r.seen_at,'-infinity')) over(partition by e.grp,e.dest)
 from events e left join public.chat_reads r on r.reader=auth.uid() and (case when e.grp then r.room else r.peer end)=e.dest
 order by e.grp,e.dest,e.at_time desc
$$;
revoke all on function public.chat_photo(uuid,boolean,text,uuid,uuid),public.chat_presence(boolean),public.read_chat(uuid,boolean,timestamptz),public.chat_overview() from public,anon;
grant execute on function public.chat_photo(uuid,boolean,text,uuid,uuid),public.chat_presence(boolean),public.read_chat(uuid,boolean,timestamptz),public.chat_overview() to authenticated;
commit;
