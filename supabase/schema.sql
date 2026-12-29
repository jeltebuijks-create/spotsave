create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default '',
  account_visibility text not null default 'private',
  app_theme text not null default 'navy',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists account_visibility text not null default 'private',
  add column if not exists app_theme text not null default 'navy';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_account_visibility_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_account_visibility_check
      check (account_visibility in ('private', 'public'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_app_theme_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_app_theme_check
      check (app_theme in ('navy', 'blue', 'sage', 'violet', 'sunset'));
  end if;
end;
$$;

create or replace function public.create_spotsave_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'user_' || substr(replace(new.id::text, '-', ''), 1, 18),
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, 'SpotSave user'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists spotsave_create_profile on auth.users;
create trigger spotsave_create_profile
after insert on auth.users
for each row execute function public.create_spotsave_profile();

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);

create unique index if not exists friendships_unique_pair
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index if not exists friendships_requester_id_idx on public.friendships (requester_id, created_at desc);
create index if not exists friendships_addressee_id_idx on public.friendships (addressee_id, created_at desc);

create or replace function public.keep_friendship_members_unchanged()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.requester_id <> old.requester_id or new.addressee_id <> old.addressee_id then
    raise exception 'Friendship members cannot be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists friendships_members_immutable on public.friendships;
create trigger friendships_members_immutable
before update on public.friendships
for each row execute function public.keep_friendship_members_unchanged();

create or replace function public.is_spotsave_friend(other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.friendships f
    where f.status = 'accepted'
      and (
        (f.requester_id = (select auth.uid()) and f.addressee_id = other_user_id)
        or (f.addressee_id = (select auth.uid()) and f.requester_id = other_user_id)
      )
  );
$$;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  place_name text not null check (char_length(place_name) between 1 and 160),
  place_address text not null default '',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  caption text not null default '' check (char_length(caption) <= 1000),
  photo_path text,
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_author_id_idx on public.posts (author_id);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists post_comments_post_created_idx on public.post_comments (post_id, created_at);

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id)
);

create index if not exists direct_messages_conversation_idx
  on public.direct_messages (sender_id, recipient_id, created_at);
create index if not exists direct_messages_reverse_conversation_idx
  on public.direct_messages (recipient_id, sender_id, created_at);

create table if not exists public.shared_maps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  icon text not null default '📍',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.shared_maps add column if not exists icon text not null default '📍';
alter table public.shared_maps add column if not exists avatar_path text;

create table if not exists public.shared_map_members (
  map_id uuid not null references public.shared_maps(id) on delete cascade,
  user_id uuid not null constraint shared_map_members_user_id_fkey references public.profiles(id) on delete cascade,
  added_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (map_id, user_id)
);

create table if not exists public.shared_map_places (
  id uuid primary key default gen_random_uuid(),
  map_id uuid not null references public.shared_maps(id) on delete cascade,
  added_by uuid not null constraint shared_map_places_added_by_fkey references public.profiles(id) on delete cascade,
  place_name text not null check (char_length(place_name) between 1 and 160),
  place_address text not null default '' check (char_length(place_address) <= 300),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  caption text not null default '' check (char_length(caption) <= 1000),
  photo_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.shared_map_ideas (
  id uuid primary key default gen_random_uuid(),
  map_id uuid not null references public.shared_maps(id) on delete cascade,
  author_id uuid not null constraint shared_map_ideas_author_id_fkey references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists shared_maps_owner_created_idx on public.shared_maps (owner_id, created_at desc);
create index if not exists shared_map_members_user_created_idx on public.shared_map_members (user_id, created_at desc);
create index if not exists shared_map_places_map_created_idx on public.shared_map_places (map_id, created_at desc);
create index if not exists shared_map_ideas_map_created_idx on public.shared_map_ideas (map_id, created_at desc);

create table if not exists public.event_api_rate_limits (
  scope_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

create index if not exists event_api_rate_limits_window_idx
  on public.event_api_rate_limits (window_started_at);

alter table public.event_api_rate_limits enable row level security;
revoke all on public.event_api_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.event_api_rate_limits to service_role;

create or replace function public.check_spotsave_event_rate_limit(caller_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  checked_at timestamptz := clock_timestamp();
  caller_count integer;
  daily_count integer;
begin
  if caller_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  delete from public.event_api_rate_limits
  where scope_key <> 'global:daily'
    and window_started_at < checked_at - interval '2 days';

  insert into public.event_api_rate_limits (scope_key, window_started_at, request_count)
  values ('ip:' || caller_hash, checked_at, 1)
  on conflict (scope_key) do update
  set window_started_at = case
        when public.event_api_rate_limits.window_started_at <= checked_at - interval '1 minute' then checked_at
        else public.event_api_rate_limits.window_started_at
      end,
      request_count = case
        when public.event_api_rate_limits.window_started_at <= checked_at - interval '1 minute' then 1
        else public.event_api_rate_limits.request_count + 1
      end
  returning request_count into caller_count;

  if caller_count > 20 then
    return false;
  end if;

  insert into public.event_api_rate_limits (scope_key, window_started_at, request_count)
  values ('global:daily', checked_at, 1)
  on conflict (scope_key) do update
  set window_started_at = case
        when public.event_api_rate_limits.window_started_at <= checked_at - interval '1 day' then checked_at
        else public.event_api_rate_limits.window_started_at
      end,
      request_count = case
        when public.event_api_rate_limits.window_started_at <= checked_at - interval '1 day' then 1
        else public.event_api_rate_limits.request_count + 1
      end
  returning request_count into daily_count;

  return daily_count <= 4500;
end;
$$;

revoke all on function public.check_spotsave_event_rate_limit(text) from public, anon, authenticated;
grant execute on function public.check_spotsave_event_rate_limit(text) to service_role;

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

alter table public.shared_map_places replica identity full;
alter table public.shared_map_ideas replica identity full;

create or replace function public.is_shared_map_member(target_map_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shared_map_members m
    where m.map_id = target_map_id and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_shared_map_owner(target_map_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shared_maps m
    where m.id = target_map_id and m.owner_id = (select auth.uid())
  );
$$;

create or replace function public.add_shared_map_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.shared_map_members (map_id, user_id, added_by)
  values (new.id, new.owner_id, new.owner_id)
  on conflict (map_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists shared_maps_add_owner on public.shared_maps;
create trigger shared_maps_add_owner
after insert on public.shared_maps
for each row execute function public.add_shared_map_owner();

create or replace function public.can_read_shared_map_photo_storage(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shared_map_places p
    where p.photo_path = object_name
      and public.is_shared_map_member(p.map_id)
  ) or exists (
    select 1 from public.shared_maps m
    where m.avatar_path = object_name
      and public.is_shared_map_member(m.id)
  );
$$;

drop policy if exists "Signed-in users can find profiles" on public.profiles;
create policy "Signed-in users can find profiles"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or account_visibility = 'public'
    or public.is_spotsave_friend(id)
  );

drop policy if exists "Users can create their profile" on public.profiles;
create policy "Users can create their profile"
  on public.profiles for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "Users can edit their profile" on public.profiles;
create policy "Users can edit their profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Participants can read friendship requests" on public.friendships;
create policy "Participants can read friendship requests"
  on public.friendships for select to authenticated
  using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));

drop policy if exists "Users can send friendship requests" on public.friendships;
create policy "Users can send friendship requests"
  on public.friendships for insert to authenticated
  with check (requester_id = (select auth.uid()) and status = 'pending');

drop policy if exists "Recipients can respond to requests" on public.friendships;
create policy "Recipients can respond to requests"
  on public.friendships for update to authenticated
  using (addressee_id = (select auth.uid()) and status = 'pending')
  with check (addressee_id = (select auth.uid()) and status = 'accepted');

drop policy if exists "Participants can remove friendships" on public.friendships;
create policy "Participants can remove friendships"
  on public.friendships for delete to authenticated
  using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));

drop policy if exists "Members can read shared maps" on public.shared_maps;
create policy "Members can read shared maps"
  on public.shared_maps for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_shared_map_member(id));

drop policy if exists "Users can create shared maps" on public.shared_maps;
create policy "Users can create shared maps"
  on public.shared_maps for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can rename shared maps" on public.shared_maps;
create policy "Owners can rename shared maps"
  on public.shared_maps for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can delete shared maps" on public.shared_maps;
create policy "Owners can delete shared maps"
  on public.shared_maps for delete to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Members can read shared map members" on public.shared_map_members;
create policy "Members can read shared map members"
  on public.shared_map_members for select to authenticated
  using (public.is_shared_map_member(map_id));

drop policy if exists "Members can invite accepted friends to shared maps" on public.shared_map_members;
create policy "Members can invite accepted friends to shared maps"
  on public.shared_map_members for insert to authenticated
  with check (
    added_by = (select auth.uid())
    and user_id <> (select auth.uid())
    and public.is_shared_map_member(map_id)
    and public.is_spotsave_friend(user_id)
  );

drop policy if exists "Members can leave and owners can remove shared map members" on public.shared_map_members;
create policy "Members can leave and owners can remove shared map members"
  on public.shared_map_members for delete to authenticated
  using (
    user_id <> (select owner_id from public.shared_maps where id = map_id)
    and (user_id = (select auth.uid()) or public.is_shared_map_owner(map_id))
  );

drop policy if exists "Members can read shared map places" on public.shared_map_places;
create policy "Members can read shared map places"
  on public.shared_map_places for select to authenticated
  using (public.is_shared_map_member(map_id));

drop policy if exists "Members can add shared map places" on public.shared_map_places;
create policy "Members can add shared map places"
  on public.shared_map_places for insert to authenticated
  with check (
    added_by = (select auth.uid())
    and public.is_shared_map_member(map_id)
    and (
      photo_path is null
      or left(photo_path, length(map_id::text || '/' || (select auth.uid())::text || '/'))
        = map_id::text || '/' || (select auth.uid())::text || '/'
    )
  );

drop policy if exists "Authors and map owners can remove shared map places" on public.shared_map_places;
create policy "Authors and map owners can remove shared map places"
  on public.shared_map_places for delete to authenticated
  using (added_by = (select auth.uid()) or public.is_shared_map_owner(map_id));

drop policy if exists "Members can read shared map ideas" on public.shared_map_ideas;
create policy "Members can read shared map ideas"
  on public.shared_map_ideas for select to authenticated
  using (public.is_shared_map_member(map_id));

drop policy if exists "Members can share shared map ideas" on public.shared_map_ideas;
create policy "Members can share shared map ideas"
  on public.shared_map_ideas for insert to authenticated
  with check (author_id = (select auth.uid()) and public.is_shared_map_member(map_id));

drop policy if exists "Authors and map owners can remove shared map ideas" on public.shared_map_ideas;
create policy "Authors and map owners can remove shared map ideas"
  on public.shared_map_ideas for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_shared_map_owner(map_id));

drop policy if exists "Friends can read posts" on public.posts;
create policy "Friends can read posts"
  on public.posts for select to authenticated
  using (author_id = (select auth.uid()) or public.is_spotsave_friend(author_id));

drop policy if exists "Users can share their own places" on public.posts;
create policy "Users can share their own places"
  on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()));

drop policy if exists "Authors can remove their posts" on public.posts;
create policy "Authors can remove their posts"
  on public.posts for delete to authenticated
  using (author_id = (select auth.uid()));

drop policy if exists "Friends can read post likes" on public.post_likes;
create policy "Friends can read post likes"
  on public.post_likes for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));

drop policy if exists "Users can like visible posts" on public.post_likes;
create policy "Users can like visible posts"
  on public.post_likes for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));

drop policy if exists "Users can remove their likes" on public.post_likes;
create policy "Users can remove their likes"
  on public.post_likes for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Friends can read post comments" on public.post_comments;
create policy "Friends can read post comments"
  on public.post_comments for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));

drop policy if exists "Users can comment on visible posts" on public.post_comments;
create policy "Users can comment on visible posts"
  on public.post_comments for insert to authenticated
  with check (author_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));

drop policy if exists "Authors can delete their comments" on public.post_comments;
create policy "Authors can delete their comments"
  on public.post_comments for delete to authenticated
  using (author_id = (select auth.uid()));

drop policy if exists "Participants can read direct messages" on public.direct_messages;
create policy "Participants can read direct messages"
  on public.direct_messages for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));

drop policy if exists "Friends can send direct messages" on public.direct_messages;
create policy "Friends can send direct messages"
  on public.direct_messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_spotsave_friend(recipient_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feed-photos', 'feed-photos', false, 20971520, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false, file_size_limit = 20971520, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.can_read_spotsave_photo(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.posts p
    where p.photo_path = object_name
      and (p.author_id = (select auth.uid()) or public.is_spotsave_friend(p.author_id))
  );
$$;

drop policy if exists "Owners can upload feed photos" on storage.objects;
create policy "Owners can upload feed photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'feed-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Friends can read shared feed photos" on storage.objects;
create policy "Friends can read shared feed photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'feed-photos' and public.can_read_spotsave_photo(name));

drop policy if exists "Owners can delete feed photos" on storage.objects;
create policy "Owners can delete feed photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'feed-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shared-map-photos', 'shared-map-photos', false, 20971520, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false, file_size_limit = 20971520, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members can upload shared map photos" on storage.objects;
create policy "Members can upload shared map photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shared-map-photos'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.is_shared_map_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "Members can read shared map photos" on storage.objects;
create policy "Members can read shared map photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'shared-map-photos' and public.can_read_shared_map_photo_storage(name));

drop policy if exists "Owners can delete their shared map photos" on storage.objects;
create policy "Owners can delete their shared map photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'shared-map-photos'
    and public.is_shared_map_member(((storage.foldername(name))[1])::uuid)
    and (
      (storage.foldername(name))[2] = (select auth.uid())::text
      or public.is_shared_map_owner(((storage.foldername(name))[1])::uuid)
    )
  );

revoke all on function public.is_spotsave_friend(uuid) from public, anon;
revoke all on function public.can_read_spotsave_photo(text) from public, anon;
revoke all on function public.is_shared_map_member(uuid) from public, anon;
revoke all on function public.is_shared_map_owner(uuid) from public, anon;
revoke all on function public.can_read_shared_map_photo_storage(text) from public, anon;
grant execute on function public.is_spotsave_friend(uuid) to authenticated;
grant execute on function public.can_read_spotsave_photo(text) to authenticated;
grant execute on function public.is_shared_map_member(uuid) to authenticated;
grant execute on function public.is_shared_map_owner(uuid) to authenticated;
grant execute on function public.can_read_shared_map_photo_storage(text) to authenticated;
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.friendships to authenticated;
grant select, insert, delete on public.posts to authenticated;
grant select, insert, delete on public.post_likes to authenticated;
grant select, insert, delete on public.post_comments to authenticated;
grant select, insert on public.direct_messages to authenticated;
grant select, insert, update, delete on public.shared_maps to authenticated;
grant select, insert, delete on public.shared_map_members to authenticated;
grant select, insert, delete on public.shared_map_places to authenticated;
grant select, insert, delete on public.shared_map_ideas to authenticated;

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array['shared_map_members', 'shared_map_places', 'shared_map_ideas'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;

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
grant insert (owner_id,name),update (name,icon,avatar_path) on public.shared_maps to authenticated;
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
