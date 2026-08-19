alter table event_attendances add column if not exists status varchar(16) not null default 'approved';
alter table event_attendances add column if not exists updated_at timestamptz not null default now();
alter table event_attendances drop constraint if exists event_attendances_status_check;
alter table event_attendances add constraint event_attendances_status_check check (status in ('pending', 'approved', 'rejected'));
create index if not exists event_attendances_event_status_idx on event_attendances(event_id, status);
