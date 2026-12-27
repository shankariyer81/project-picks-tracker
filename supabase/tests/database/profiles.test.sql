begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Two people who have signed in with Google, and one more for bans.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

create function pg_temp.sign_in(who uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true);
$$;

select ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), 'row level security is on');

-- Signed out
set local role anon;
select throws_ok($$ select public.choose_handle('visitor') $$, '42501', null, 'a visitor cannot choose a handle');
select throws_ok($$ insert into public.profiles (id, handle, display_name) values (gen_random_uuid(), 'sneaky', 'x') $$, '42501', null, 'a visitor cannot insert a profile');

-- Person A
set local role authenticated;
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select is(public.choose_handle('ab'), 'invalid', 'too short');
select is(public.choose_handle('abcdefghijklmnopqrstu'), 'invalid', 'too long');
select is(public.choose_handle('Shankar'), 'invalid', 'capital letters');
select is(public.choose_handle('a b c'), 'invalid', 'spaces');
select is(public.choose_handle('émile'), 'invalid', 'accents');
select is(public.choose_handle(E'abc\n'), 'invalid', 'trailing newline');
select is(public.choose_handle(null), 'invalid', 'nothing');
select is(public.choose_handle('fight_fan1'), 'ok', 'a valid handle is accepted');
select is(public.choose_handle('second_one'), 'already_chosen', 'only one handle each');
select is((select display_name from public.profiles where handle = 'fight_fan1'), 'fight_fan1', 'display name starts as the handle');

select lives_ok($$ update public.profiles set display_name = 'Fight Fan', bio = 'hi' where handle = 'fight_fan1' $$, 'can edit own name and bio');
select throws_ok($$ update public.profiles set handle = 'new_name' $$, '42501', null, 'handle cannot be changed');
select throws_ok($$ update public.profiles set banned_at = null $$, '42501', null, 'cannot touch bans');
select throws_ok($$ delete from public.profiles $$, '42501', null, 'cannot delete a profile');
select throws_ok($$ insert into public.profiles (id, handle, display_name) values ('00000000-0000-0000-0000-00000000000a', 'direct', 'x') $$, '42501', null, 'cannot insert directly');

-- Person B
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000b');
select is(public.choose_handle('fight_fan1'), 'taken', 'a taken handle is refused');
update public.profiles set bio = 'hacked' where handle = 'fight_fan1';
select is((select bio from public.profiles where handle = 'fight_fan1'), 'hi', 'cannot edit someone else');

-- A banned person can read but not write
reset role;
update public.profiles set banned_at = now() where handle = 'fight_fan1';
set local role authenticated;
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
update public.profiles set bio = 'still here' where handle = 'fight_fan1';
select is((select bio from public.profiles where handle = 'fight_fan1'), 'hi', 'a banned person cannot edit their profile');

-- Deleting the sign-in keeps the profile
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*)::int from public.profiles where handle = 'fight_fan1'), 1, 'profile survives its sign-in being deleted');

set local role anon;
select is((select count(*)::int from public.profiles where handle = 'fight_fan1'), 1, 'visitors can read profiles');
select hasnt_column('public', 'profiles', 'email', 'no email on profiles');

select * from finish();
rollback;
