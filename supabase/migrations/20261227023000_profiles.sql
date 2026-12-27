-- Step 1: profiles and choosing a handle.

-- id matches auth.users.id, but there is deliberately no foreign key: deleting
-- someone's sign-in must not delete their profile or, later, their picks.
create table public.profiles (
  id uuid primary key,
  created_at timestamptz not null default now(),
  handle text not null,
  display_name text not null,
  bio text not null default '',
  banned_at timestamptz,
  constraint profiles_handle_key unique (handle),
  constraint profiles_handle_format check (handle ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_display_name_length
    check (char_length(btrim(display_name)) between 1 and 40),
  constraint profiles_bio_length check (char_length(bio) <= 160)
);

alter table public.profiles enable row level security;

-- Start from no access, then grant only what each role needs.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (display_name, bio) on public.profiles to authenticated;

create policy "Anyone can read profiles"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "People can edit their own profile unless banned"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id and banned_at is null)
  with check ((select auth.uid()) = id and banned_at is null);

-- The only way to create a profile. The display name starts as the handle, not
-- the person's Google name, so nobody's real name is published without asking.
-- Returns 'ok', 'signed_out', 'invalid', 'taken' or 'already_chosen'.
create function public.choose_handle(new_handle text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  broken_constraint text;
begin
  if caller is null then
    return 'signed_out';
  end if;

  if new_handle is null or new_handle !~ '^[a-z0-9_]{3,20}$' then
    return 'invalid';
  end if;

  insert into public.profiles (id, handle, display_name)
  values (caller, new_handle, new_handle);

  return 'ok';
exception
  -- Relying on the constraints means two people asking for the same handle at
  -- the same moment can't both get it.
  when unique_violation then
    get stacked diagnostics broken_constraint = constraint_name;
    if broken_constraint = 'profiles_pkey' then
      return 'already_chosen';
    end if;
    return 'taken';
end;
$$;

revoke execute on function public.choose_handle(text) from public, anon;
grant execute on function public.choose_handle(text) to authenticated;
