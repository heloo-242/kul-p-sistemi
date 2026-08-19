-- Run this once on an existing Clubify PostgreSQL database.
-- It normalizes existing identity values, prevents duplicate phone accounts,
-- and leaves every existing role (including club_president) unchanged.

begin;

update users
set
  email = lower(trim(email)),
  phone = regexp_replace(phone, '\D', '', 'g');

do $$
begin
  if exists (
    select 1
    from users
    group by phone
    having count(*) > 1
  ) then
    raise notice 'Duplicate phone numbers exist. The unique phone index was skipped; resolve duplicates before adding it.';
  else
    create unique index if not exists users_phone_unique_idx on users (phone);
  end if;
end $$;

commit;
