-- Apply after social.sql. Keep existing direct messages and ideas intact.
begin;
alter table public.direct_messages
 add column if not exists reply_id uuid references public.direct_messages(id) on delete set null,
 add column if not exists heart boolean not null default false;
alter table public.shared_map_ideas
 add column if not exists chat boolean not null default false,
 add column if not exists reply_id uuid references public.shared_map_ideas(id) on delete set null,
 add column if not exists place_ref uuid references public.shared_map_places(id) on delete cascade,
 add column if not exists heart boolean not null default false;
grant insert(reply_id,heart),delete on public.direct_messages to authenticated;
grant insert(chat,reply_id,place_ref,heart) on public.shared_map_ideas to authenticated;
create unique index if not exists dm_heart on public.direct_messages(sender_id,reply_id) where heart;
create unique index if not exists map_heart on public.shared_map_ideas(author_id,reply_id) where heart;
create unique index if not exists place_heart on public.shared_map_ideas(author_id,place_ref) where heart and reply_id is null;
create index if not exists dm_parent on public.direct_messages(reply_id);
create index if not exists idea_parent on public.shared_map_ideas(reply_id);
create index if not exists idea_place on public.shared_map_ideas(place_ref);
create index if not exists private_places on public.posts(direct_to,author_id,created_at desc) where direct_to is not null;
drop policy if exists undo_heart on public.direct_messages;
create policy undo_heart on public.direct_messages for delete to authenticated using(sender_id=auth.uid() and heart);
drop policy if exists chat_friends on public.direct_messages;
create policy chat_friends on public.direct_messages as restrictive for select to authenticated using(
 (sender_id=auth.uid() and public.is_spotsave_friend(recipient_id)) or
 (recipient_id=auth.uid() and public.is_spotsave_friend(sender_id)));
-- Invoker rights ensure referenced messages are also visible to the sender.
create or replace function public.check_chat_context() returns trigger language plpgsql set search_path='' as $$
begin
 if new.heart and new.body<>'♥' then raise exception 'Invalid reaction';end if;
 if tg_table_name='direct_messages' then
  if (new.heart and new.reply_id is null) or (new.reply_id is not null and not exists(
   select from public.direct_messages m where m.id=new.reply_id and not m.heart and
   ((m.sender_id=new.sender_id and m.recipient_id=new.recipient_id) or
    (m.sender_id=new.recipient_id and m.recipient_id=new.sender_id))
  )) then raise exception 'Invalid conversation';end if;
 else
  if (not new.chat and (new.reply_id is not null or new.place_ref is not null or new.heart))
   or (new.heart and new.reply_id is null and new.place_ref is null)
   or (new.place_ref is not null and not exists(select from public.shared_map_places p where p.id=new.place_ref and p.map_id=new.map_id))
   or (new.reply_id is not null and not exists(select from public.shared_map_ideas m where m.id=new.reply_id and m.map_id=new.map_id and not m.heart and m.place_ref is not distinct from new.place_ref))
  then raise exception 'Invalid conversation';end if;
 end if;
 return new;
end $$;
revoke all on function public.check_chat_context() from public,anon,authenticated;
drop trigger if exists chat_context on public.direct_messages;
create trigger chat_context before insert on public.direct_messages for each row execute function public.check_chat_context();
drop trigger if exists chat_context on public.shared_map_ideas;
create trigger chat_context before insert on public.shared_map_ideas for each row execute function public.check_chat_context();
-- Remove reactions with their target before the reply FK is set to null.
create or replace function public.remove_chat_hearts() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not old.heart then
  if tg_table_name='direct_messages' then delete from public.direct_messages where reply_id=old.id and heart;
  else delete from public.shared_map_ideas where reply_id=old.id and heart;end if;
 end if;
 return old;
end $$;
revoke all on function public.remove_chat_hearts() from public,anon,authenticated;
drop trigger if exists remove_hearts on public.direct_messages;
create trigger remove_hearts before delete on public.direct_messages for each row execute function public.remove_chat_hearts();
drop trigger if exists remove_hearts on public.shared_map_ideas;
create trigger remove_hearts before delete on public.shared_map_ideas for each row execute function public.remove_chat_hearts();
do $$
declare tab text;
begin
 if exists(select from pg_publication where pubname='supabase_realtime' and not puballtables) then
 foreach tab in array array['shared_map_ideas','shared_map_places','shared_map_members'] loop
 if not exists(select from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=tab) then
 execute format('alter publication supabase_realtime add table public.%I',tab);
 end if;
 end loop;
 end if;
end $$;
commit;
