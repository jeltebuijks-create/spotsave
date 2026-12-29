-- SpotSave: enable shared-map icons and group chat photos.
-- Run this once in Supabase SQL Editor after schema.sql/privacy.sql/chat-setup.sql.
begin;

alter table public.shared_maps
  add column if not exists icon text not null default '📍';
alter table public.shared_maps
  add column if not exists avatar_path text;

grant update (name, icon, avatar_path) on public.shared_maps to authenticated;

create or replace function public.can_read_shared_map_photo_storage(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shared_map_places p
    where p.photo_path = object_name
      and public.is_shared_map_member(p.map_id)
  ) or exists (
    select 1
    from public.shared_maps m
    where m.avatar_path = object_name
      and public.is_shared_map_member(m.id)
  );
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shared-map-photos', 'shared-map-photos', false, 20971520,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = 20971520,
    allowed_mime_types = excluded.allowed_mime_types;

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
  using (bucket_id = 'shared-map-photos'
         and public.can_read_shared_map_photo_storage(name));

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

grant execute on function public.can_read_shared_map_photo_storage(text) to authenticated;
notify pgrst, 'reload schema';
commit;
