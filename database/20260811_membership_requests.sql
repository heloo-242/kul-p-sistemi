-- Existing Clubify database migration: turns approved memberships into the
-- requested status name without deleting users, clubs, or memberships.
begin;

alter table club_memberships drop constraint if exists club_memberships_status_check;
update club_memberships set status = 'approved' where status = 'active';
alter table club_memberships add constraint club_memberships_status_check
  check (status in ('pending', 'approved', 'rejected', 'removed'));

drop index if exists club_memberships_president_idx;
create index club_memberships_president_idx on club_memberships(club_id)
  where membership_role = 'president' and status = 'approved';

commit;
