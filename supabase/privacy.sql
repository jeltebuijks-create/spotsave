-- After security.sql. Review and test on staging first.
begin;
create table if not exists public.safety_blocks (
 blocker uuid not null default auth.uid() references auth.users on delete cascade,
 blocked uuid not null references auth.users on delete cascade,
 label text not null default '' check(length(label)<=60),
 primary key(blocker,blocked),check(blocker<>blocked)
);
create table if not exists public.safety_reports (
 id uuid primary key default gen_random_uuid(),
 reporter uuid references auth.users on delete cascade default auth.uid(),
 subject uuid references auth.users on delete cascade not null,
 kind text not null check(kind in ('profile','post','place','idea','comment','message','map')),
 item uuid not null, reason text not null check(length(btrim(reason)) between 3 and 800),
 created_at timestamptz not null default now(),status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
 unique(reporter,kind,item),check(reporter<>subject)
);
create table if not exists public.safety_limits (
 account uuid primary key references auth.users on delete cascade,
 until_at timestamptz not null, reason text not null
);
create table if not exists public.privacy_requests (
 id uuid primary key default gen_random_uuid(), email text not null check(length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
 kind text not null check(kind in ('delete','access','support','correction','objection')),
 body text not null default '' check(length(body)<=1000), created_at timestamptz not null default now(),
 status text not null default 'open' check(status in ('open','verifying','closed'))
);
alter table public.safety_blocks enable row level security;
alter table public.safety_reports enable row level security;
alter table public.safety_limits enable row level security;
alter table public.privacy_requests enable row level security;
revoke all on public.safety_blocks,public.safety_reports,public.safety_limits,public.privacy_requests from public,anon,authenticated;
grant all on public.safety_blocks,public.safety_reports,public.safety_limits,public.privacy_requests to service_role;
grant select,delete,insert(blocked,label) on public.safety_blocks to authenticated;
grant insert(subject,kind,item,reason) on public.safety_reports to authenticated;
grant insert(email,kind,body) on public.privacy_requests to anon,authenticated;
drop policy if exists own_blocks on public.safety_blocks;
create policy own_blocks on public.safety_blocks to authenticated using(blocker=auth.uid()) with check(blocker=auth.uid());
drop policy if exists send_request on public.privacy_requests;
create policy send_request on public.privacy_requests for insert to anon,authenticated with check(true);
create or replace function public.limit_requests() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='privacy_requests' then
  new.email=lower(btrim(new.email));
  perform pg_advisory_xact_lock(hashtext(new.email));
  if (select count(*) from public.privacy_requests where email=new.email and created_at>now()-interval '1 hour')>=3 then return null;end if;
 else
  perform pg_advisory_xact_lock(hashtext(new.reporter::text));
  if (select count(*) from public.safety_reports where reporter=new.reporter and created_at>now()-interval '1 hour')>=20 then raise exception 'Report limit'; end if;
 end if;
 return new;
end $$;
revoke all on function public.limit_requests() from public,anon,authenticated;
drop trigger if exists limit_requests on public.privacy_requests;
create trigger limit_requests before insert on public.privacy_requests for each row execute function public.limit_requests();
drop trigger if exists limit_reports on public.safety_reports;
create trigger limit_reports before insert on public.safety_reports for each row execute function public.limit_requests();

create or replace function public.can_interact(other_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users where id=auth.uid())
 and not exists(select 1 from public.safety_blocks where (blocker=auth.uid() and blocked=other_id) or (blocked=auth.uid() and blocker=other_id))
 and not exists(select 1 from public.safety_limits where account in(auth.uid(),other_id) and until_at>now())
$$;
create or replace function public.after_block() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.friendships where (requester_id=new.blocker and addressee_id=new.blocked) or (requester_id=new.blocked and addressee_id=new.blocker);
 return new;
end $$;
revoke all on function public.after_block() from public,anon,authenticated;
drop trigger if exists after_block on public.safety_blocks;
create trigger after_block after insert on public.safety_blocks for each row execute function public.after_block();
revoke all on function public.can_interact(uuid) from public,anon;
grant execute on function public.can_interact(uuid) to authenticated;
drop policy if exists safety_guard on public.profiles;
create policy safety_guard on public.profiles as restrictive to authenticated using (id=auth.uid() or public.can_interact(id)) with check(public.can_interact(id));
drop policy if exists safety_guard on public.friendships;
create policy safety_guard on public.friendships as restrictive to authenticated using (public.can_interact(requester_id) and public.can_interact(addressee_id));
drop policy if exists safety_guard on public.posts;
create policy safety_guard on public.posts as restrictive to authenticated using (public.can_interact(author_id));
drop policy if exists safety_guard on public.post_comments;
create policy safety_guard on public.post_comments as restrictive to authenticated using (public.can_interact(author_id));
drop policy if exists safety_guard on public.post_likes;
create policy safety_guard on public.post_likes as restrictive to authenticated using (public.can_interact(user_id));
drop policy if exists safety_guard on public.direct_messages;
create policy safety_guard on public.direct_messages as restrictive to authenticated using (public.can_interact(sender_id) and public.can_interact(recipient_id));
drop policy if exists safety_guard on public.shared_maps;
create policy safety_guard on public.shared_maps as restrictive to authenticated using (public.can_interact(owner_id));
drop policy if exists safety_guard on public.shared_map_members;
create policy safety_guard on public.shared_map_members as restrictive to authenticated using (public.can_interact(user_id) and public.can_interact(added_by));
drop policy if exists safety_guard on public.shared_map_places;
create policy safety_guard on public.shared_map_places as restrictive to authenticated using (public.can_interact(added_by));
drop policy if exists safety_guard on public.shared_map_ideas;
create policy safety_guard on public.shared_map_ideas as restrictive to authenticated using (public.can_interact(author_id));
create or replace function public.is_shared_map_member(target_map_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.shared_map_members m join public.shared_maps s on s.id=m.map_id where m.user_id=auth.uid() and m.map_id=target_map_id and public.can_interact(s.owner_id))
$$;
create or replace function public.can_read_shared_map_photo_storage(object_name text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.shared_map_places p where p.photo_path=object_name and public.can_interact(p.added_by) and public.is_shared_map_member(p.map_id))
$$;
create or replace function public.can_read_spotsave_photo(object_name text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.posts p where p.photo_path=object_name and public.can_interact(p.author_id) and (p.author_id=auth.uid() or public.is_spotsave_friend(p.author_id)))
$$;
drop policy if exists safety_upload on storage.objects;
create policy safety_upload on storage.objects as restrictive for insert to authenticated with check(bucket_id not in ('shared-map-photos','feed-photos') or public.can_interact(auth.uid()));
drop policy if exists submit_report on public.safety_reports;
create policy submit_report on public.safety_reports for insert to authenticated with check(reporter=auth.uid() and public.can_interact(subject) and case kind
 when 'profile' then item=subject and (exists(select 1 from public.profiles p where p.id=subject) or exists(select 1 from public.shared_map_members m where m.user_id=subject) or exists(select 1 from public.friendships f where subject in(f.requester_id,f.addressee_id)))
 when 'post' then exists(select 1 from public.posts p where p.id=item and p.author_id=subject)
 when 'place' then exists(select 1 from public.shared_map_places p where p.id=item and p.added_by=subject)
 when 'idea' then exists(select 1 from public.shared_map_ideas p where p.id=item and p.author_id=subject)
 when 'comment' then exists(select 1 from public.post_comments p where p.id=item and p.author_id=subject)
 when 'message' then exists(select 1 from public.direct_messages p where p.id=item and p.sender_id=subject)
 when 'map' then exists(select 1 from public.shared_maps p where p.id=item and p.owner_id=subject)
 else false end);

-- A service-only inventory includes abandoned uploads and contributions to owned maps.
create or replace function public.account_files(account_id uuid) returns table(bucket text,path text)
language sql stable security definer set search_path='' as $$
 select o.bucket_id,o.name from storage.objects o where
 (o.bucket_id='feed-photos' and split_part(o.name,'/',1)=account_id::text)
 or (o.bucket_id='shared-map-photos' and (split_part(o.name,'/',2)=account_id::text or exists(
 select 1 from public.shared_maps m where m.owner_id=account_id and m.id::text=split_part(o.name,'/',1))))
 order by 1,2 limit 100
$$;
revoke all on function public.account_files(uuid) from public,anon,authenticated;
grant execute on function public.account_files(uuid) to service_role;
-- Do not remove other people's map memberships when the inviter leaves.
alter table public.shared_map_members alter column added_by drop not null;
alter table public.shared_map_members drop constraint if exists shared_map_members_added_by_fkey;
alter table public.shared_map_members add constraint shared_map_members_added_by_fkey foreign key(added_by) references public.profiles(id) on delete set null;
-- Moderator-managed phrases. Never log the submitted body in the rejection.
create table if not exists public.safety_filters (phrase text primary key check(length(btrim(phrase)) between 4 and 120));
alter table public.safety_filters enable row level security;
revoke all on public.safety_filters from public,anon,authenticated;
grant all on public.safety_filters to service_role;
insert into public.safety_filters(phrase) values ('ik ga je vermoorden'),('i will kill you'),('stuur je wachtwoord'),('send me your password') on conflict do nothing;
create or replace function public.filter_spotsave_text() returns trigger language plpgsql security definer set search_path='' as $$
declare content text;
begin
 select lower(string_agg(value,' ')) into content from jsonb_each_text(to_jsonb(new))
 where key in ('body','display_name','username','place_name','place_address','caption','name');
 if exists(select from public.safety_filters where strpos(regexp_replace(content,'[[:space:]]+',' ','g'),lower(phrase))>0)
 then raise exception 'Content rejected. See community guidelines or contact Support.' using errcode='23514';end if;
 return new;
end $$;
revoke all on function public.filter_spotsave_text() from public,anon,authenticated;
drop trigger if exists filter_text on public.profiles;
create trigger filter_text before insert or update on public.profiles for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.posts;
create trigger filter_text before insert or update on public.posts for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.post_comments;
create trigger filter_text before insert or update on public.post_comments for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.direct_messages;
create trigger filter_text before insert or update on public.direct_messages for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.shared_maps;
create trigger filter_text before insert or update on public.shared_maps for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.shared_map_ideas;
create trigger filter_text before insert or update on public.shared_map_ideas for each row execute function public.filter_spotsave_text();
drop trigger if exists filter_text on public.shared_map_places;
create trigger filter_text before insert or update on public.shared_map_places for each row execute function public.filter_spotsave_text();
commit;
