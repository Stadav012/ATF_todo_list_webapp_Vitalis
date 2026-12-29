-- Vitalis schema: profiles, lists, items, sharing, and RLS.

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now(),
  constraint profiles_email_lowercase check (email = lower(email))
);

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lists_name_not_blank check (char_length(trim(name)) > 0),
  constraint lists_name_length check (char_length(name) <= 120)
);

create table if not exists public.list_shares (
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null,
  done boolean not null default false,
  due_date date,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_text_not_blank check (char_length(trim(text)) > 0),
  constraint items_text_length check (char_length(text) <= 500)
);

create index if not exists lists_owner_id_idx on public.lists (owner_id);
create index if not exists list_shares_user_id_idx on public.list_shares (user_id);
create index if not exists items_list_id_position_idx on public.items (list_id, position);
create index if not exists items_list_id_done_idx on public.items (list_id, done);
create index if not exists profiles_email_idx on public.profiles (email);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, lower(new.email))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create or replace function private.auto_confirm_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null and new.email_confirmed_at is null then
    new.email_confirmed_at = now();
  end if;
  return new;
end;
$$;

create or replace function private.is_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lists
    where id = p_list_id
      and owner_id = (select auth.uid())
  );
$$;

create or replace function private.can_access_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lists
    where id = p_list_id
      and owner_id = (select auth.uid())
  )
  or exists (
    select 1
    from public.list_shares
    where list_id = p_list_id
      and user_id = (select auth.uid())
  );
$$;

create or replace function private.can_view_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_profile_id = (select auth.uid())
    or exists (
      select 1
      from public.lists l
      join public.list_shares s on s.list_id = l.id
      where (l.owner_id = (select auth.uid()) and s.user_id = p_profile_id)
         or (l.owner_id = p_profile_id and s.user_id = (select auth.uid()))
    );
$$;

create or replace function private.share_list_with_email(p_list_id uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_target uuid;
  v_email text;
begin
  if (select auth.uid()) is null then
    raise exception 'Not authenticated';
  end if;

  v_email := lower(trim(p_email));
  if v_email is null or v_email = '' then
    raise exception 'Email is required';
  end if;

  select owner_id into v_owner from public.lists where id = p_list_id;
  if v_owner is null then
    raise exception 'List not found';
  end if;
  if v_owner <> (select auth.uid()) then
    raise exception 'Only the list owner can share this list';
  end if;

  select id into v_target from public.profiles where email = v_email;
  if v_target is null then
    raise exception 'No account found for that email';
  end if;
  if v_target = v_owner then
    raise exception 'You already own this list';
  end if;

  insert into public.list_shares (list_id, user_id)
  values (p_list_id, v_target)
  on conflict do nothing;
end;
$$;

create or replace function private.unshare_list(p_list_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Not authenticated';
  end if;

  select owner_id into v_owner from public.lists where id = p_list_id;
  if v_owner is null then
    raise exception 'List not found';
  end if;
  if v_owner <> (select auth.uid()) and p_user_id <> (select auth.uid()) then
    raise exception 'Not allowed to remove this share';
  end if;

  delete from public.list_shares
  where list_id = p_list_id
    and user_id = p_user_id;
end;
$$;

create or replace function public.share_list_with_email(p_list_id uuid, p_email text)
returns void
language sql
set search_path = ''
as $$
  select private.share_list_with_email(p_list_id, p_email);
$$;

create or replace function public.unshare_list(p_list_id uuid, p_user_id uuid)
returns void
language sql
set search_path = ''
as $$
  select private.unshare_list(p_list_id, p_user_id);
$$;

drop trigger if exists lists_set_updated_at on public.lists;
create trigger lists_set_updated_at
before update on public.lists
for each row execute function private.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
before update on public.items
for each row execute function private.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

drop trigger if exists auto_confirm_email on auth.users;
create trigger auto_confirm_email
before insert on auth.users
for each row execute function private.auto_confirm_email();

alter table public.profiles enable row level security;
alter table public.lists enable row level security;
alter table public.list_shares enable row level security;
alter table public.items enable row level security;

drop policy if exists profiles_select_own_or_shared on public.profiles;
create policy profiles_select_own_or_shared
on public.profiles
for select
to authenticated
using ((select private.can_view_profile(id)));

drop policy if exists lists_select_accessible on public.lists;
create policy lists_select_accessible
on public.lists
for select
to authenticated
using (
  owner_id = (select auth.uid())
  or exists (
    select 1
    from public.list_shares
    where list_shares.list_id = lists.id
      and list_shares.user_id = (select auth.uid())
  )
);

drop policy if exists lists_insert_own on public.lists;
create policy lists_insert_own
on public.lists
for insert
to authenticated
with check (owner_id = (select auth.uid()));

drop policy if exists lists_update_own on public.lists;
create policy lists_update_own
on public.lists
for update
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

drop policy if exists lists_delete_own on public.lists;
create policy lists_delete_own
on public.lists
for delete
to authenticated
using (owner_id = (select auth.uid()));

drop policy if exists list_shares_select_related on public.list_shares;
create policy list_shares_select_related
on public.list_shares
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_list_owner(list_id))
);

drop policy if exists items_select_accessible on public.items;
create policy items_select_accessible
on public.items
for select
to authenticated
using ((select private.can_access_list(list_id)));

drop policy if exists items_insert_accessible on public.items;
create policy items_insert_accessible
on public.items
for insert
to authenticated
with check ((select private.can_access_list(list_id)));

drop policy if exists items_update_accessible on public.items;
create policy items_update_accessible
on public.items
for update
to authenticated
using ((select private.can_access_list(list_id)))
with check ((select private.can_access_list(list_id)));

drop policy if exists items_delete_accessible on public.items;
create policy items_delete_accessible
on public.items
for delete
to authenticated
using ((select private.can_access_list(list_id)));

revoke all on table public.profiles from anon, authenticated, public;
revoke all on table public.lists from anon, authenticated, public;
revoke all on table public.list_shares from anon, authenticated, public;
revoke all on table public.items from anon, authenticated, public;

grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.lists to authenticated;
grant select on table public.list_shares to authenticated;
grant select, insert, update, delete on table public.items to authenticated;

grant all on table public.profiles to service_role;
grant all on table public.lists to service_role;
grant all on table public.list_shares to service_role;
grant all on table public.items to service_role;

revoke all on function private.set_updated_at() from public;
revoke all on function private.handle_new_user() from public;
revoke all on function private.auto_confirm_email() from public;
revoke all on function private.is_list_owner(uuid) from public;
revoke all on function private.can_access_list(uuid) from public;
revoke all on function private.can_view_profile(uuid) from public;
revoke all on function private.share_list_with_email(uuid, text) from public;
revoke all on function private.unshare_list(uuid, uuid) from public;
revoke all on function public.share_list_with_email(uuid, text) from public;
revoke all on function public.unshare_list(uuid, uuid) from public;

grant execute on function private.is_list_owner(uuid) to authenticated;
grant execute on function private.can_access_list(uuid) to authenticated;
grant execute on function private.can_view_profile(uuid) to authenticated;
grant execute on function private.share_list_with_email(uuid, text) to authenticated;
grant execute on function private.unshare_list(uuid, uuid) to authenticated;
grant execute on function public.share_list_with_email(uuid, text) to authenticated, service_role;
grant execute on function public.unshare_list(uuid, uuid) to authenticated, service_role;
