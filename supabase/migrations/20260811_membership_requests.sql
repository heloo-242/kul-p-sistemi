-- Align Supabase memberships with the app's request lifecycle.
begin;

alter table public.club_memberships drop constraint if exists club_memberships_status_check;
update public.club_memberships set status = 'approved' where status = 'active';
alter table public.club_memberships add constraint club_memberships_status_check
  check (status in ('pending', 'approved', 'rejected', 'removed'));

drop index if exists public.club_memberships_president_idx;
create index club_memberships_president_idx on public.club_memberships(club_id)
  where membership_role = 'president' and status = 'approved';

create or replace function private.is_club_president_of(target_club_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_memberships m join public.profiles p on p.id = m.user_id
    where m.club_id = target_club_id and m.user_id = (select auth.uid())
      and m.membership_role = 'president' and m.status = 'approved' and p.role = 'club_president'
  )
$$;

commit;
