alter type public.app_role add value if not exists 'admin';
alter table public.clubs add column if not exists activities text;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
$$;

drop policy if exists "Students view clubs, presidents view only their club" on public.clubs;
create policy "Students view clubs, presidents view own club, admins view all" on public.clubs for select to authenticated using ((select private.is_student()) or (select private.is_club_president_of(id)) or (select private.is_admin()));

drop policy if exists "Presidents update only their club" on public.clubs;
create policy "Presidents update own club, admins manage all" on public.clubs for all to authenticated using ((select private.is_club_president_of(id)) or (select private.is_admin())) with check ((select private.is_club_president_of(id)) or (select private.is_admin()));

-- Bootstrap one administrator manually from the Supabase SQL editor:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
