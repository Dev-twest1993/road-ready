-- Road Ready: new tables only, all named rr_. Does not touch any 75 Hard table.
create table if not exists public.rr_config (key text primary key, value text not null);
alter table public.rr_config enable row level security;
create table if not exists public.rr_members (user_id uuid primary key references auth.users(id) on delete cascade, name text, joined_at timestamptz not null default now());
alter table public.rr_members enable row level security;
create or replace function public.rr_is_member() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.rr_members where user_id = auth.uid()); $$;
revoke all on function public.rr_is_member() from public, anon;
grant execute on function public.rr_is_member() to authenticated;
drop policy if exists rr_members_read on public.rr_members;
create policy rr_members_read on public.rr_members for select to authenticated using (public.rr_is_member());
create or replace function public.rr_join(code text, display_name text) returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if auth.uid() is null then return false; end if;
  select exists(select 1 from public.rr_config where key = 'join_code' and value = lower(trim(code))) into ok;
  if not ok then return false; end if;
  insert into public.rr_members(user_id, name) values (auth.uid(), nullif(trim(display_name), '')) on conflict (user_id) do update set name = coalesce(excluded.name, rr_members.name);
  return true;
end $$;
revoke all on function public.rr_join(text, text) from public, anon;
grant execute on function public.rr_join(text, text) to authenticated;
create table if not exists public.rr_items (
  id uuid primary key default gen_random_uuid(),
  env text not null default 'test' check (env in ('test','prod')),
  kind text not null,
  parent_id uuid references public.rr_items(id) on delete cascade,
  position double precision not null default 0,
  title text not null default '',
  done boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index if not exists rr_items_env_kind on public.rr_items(env, kind);
create index if not exists rr_items_parent on public.rr_items(parent_id);
alter table public.rr_items enable row level security;
drop policy if exists rr_items_select on public.rr_items;
drop policy if exists rr_items_insert on public.rr_items;
drop policy if exists rr_items_update on public.rr_items;
drop policy if exists rr_items_delete on public.rr_items;
create policy rr_items_select on public.rr_items for select to authenticated using (public.rr_is_member());
create policy rr_items_insert on public.rr_items for insert to authenticated with check (public.rr_is_member());
create policy rr_items_update on public.rr_items for update to authenticated using (public.rr_is_member()) with check (public.rr_is_member());
create policy rr_items_delete on public.rr_items for delete to authenticated using (public.rr_is_member());
create or replace function public.rr_touch() returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists rr_items_touch on public.rr_items;
create trigger rr_items_touch before update on public.rr_items for each row execute function public.rr_touch();
-- The household join code is NOT stored in this file. Set it once in the Supabase SQL editor:
--   insert into public.rr_config(key, value) values ('join_code', '<your code>') on conflict (key) do update set value = excluded.value;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'rr_items') then
    alter publication supabase_realtime add table public.rr_items;
  end if;
end $$;
