-- The chat id is not part of the public catalog or the customer's order records.
create table public.dz_telegram_settings (
 id integer primary key check(id=1),
 chat_id text check(chat_id is null or chat_id ~ '^[1-9][0-9]{0,15}$'),
 paired_at timestamptz,
 check ((chat_id is null)=(paired_at is null))
);
alter table public.dz_telegram_settings enable row level security;
revoke all on public.dz_telegram_settings from public,anon,authenticated;
grant select(id,chat_id) on public.dz_telegram_settings to anon;
grant select(id,chat_id,paired_at),update(chat_id,paired_at) on public.dz_telegram_settings to authenticated;
-- dz_store already requires either the server access header (anon) or the
-- verified portfolio owner (authenticated). No new authorization secret.
create policy dz_telegram_server_read on public.dz_telegram_settings for select to anon
 using ((select exists(select 1 from public.dz_store where id=1)));
create policy dz_telegram_owner_read on public.dz_telegram_settings for select to authenticated
 using ((select exists(select 1 from public.dz_store where id=1)));
create policy dz_telegram_owner_edit on public.dz_telegram_settings for update to authenticated
 using ((select exists(select 1 from public.dz_store where id=1)))
 with check ((select exists(select 1 from public.dz_store where id=1)));
insert into public.dz_telegram_settings(id) values (1);
