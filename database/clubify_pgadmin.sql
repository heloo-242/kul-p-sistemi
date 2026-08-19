-- Clubify PostgreSQL schema for pgAdmin 4
-- First create an empty database named "clubify", then run this file in Query Tool.

create extension if not exists pgcrypto;

do $$ begin
  create type user_role as enum ('student', 'club_president', 'adviser', 'university_admin', 'admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type membership_role as enum ('member', 'president');
exception when duplicate_object then null;
end $$;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email varchar(255) not null unique,
  password_hash text not null,
  first_name varchar(80) not null,
  last_name varchar(80) not null,
  school varchar(160) not null,
  phone varchar(30) not null unique,
  role user_role not null default 'student',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists clubs (
  id uuid primary key default gen_random_uuid(),
  name varchar(160) not null unique,
  description text,
  logo_url text,
  cover_url text,
  email varchar(255),
  phone varchar(30),
  social_links jsonb not null default '{}'::jsonb,
  meeting_schedule text,
  activities text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  membership_role membership_role not null default 'member',
  status varchar(16) not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (club_id, user_id)
);

create table if not exists club_announcements (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title varchar(220) not null,
  body text not null,
  status varchar(16) not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  expires_at timestamptz,
  created_by uuid not null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists club_events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title varchar(220) not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  capacity integer check (capacity is null or capacity > 0),
  status varchar(16) not null default 'draft' check (status in ('draft', 'published', 'cancelled')),
  qr_checkin_enabled boolean not null default false,
  created_by uuid not null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists event_attendances (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references club_events(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  checked_in_at timestamptz,
  status varchar(16) not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table if not exists club_assets (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  asset_type varchar(10) not null check (asset_type in ('image', 'video')),
  album_name varchar(160),
  file_url text not null,
  caption text,
  uploaded_by uuid not null references users(id),
  created_at timestamptz not null default now()
);

create table if not exists club_documents (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title varchar(220) not null,
  document_type varchar(80) not null default 'other',
  file_url text not null,
  uploaded_by uuid not null references users(id),
  created_at timestamptz not null default now()
);

create index if not exists club_memberships_user_idx on club_memberships(user_id, club_id);
create index if not exists club_memberships_president_idx on club_memberships(club_id) where membership_role = 'president' and status = 'approved';
create index if not exists club_events_club_date_idx on club_events(club_id, starts_at);
create index if not exists club_announcements_club_date_idx on club_announcements(club_id, published_at desc);
create index if not exists event_attendances_event_idx on event_attendances(event_id);

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_updated_at on users;
create trigger users_updated_at before update on users for each row execute procedure set_updated_at();
drop trigger if exists clubs_updated_at on clubs;
create trigger clubs_updated_at before update on clubs for each row execute procedure set_updated_at();
drop trigger if exists memberships_updated_at on club_memberships;
create trigger memberships_updated_at before update on club_memberships for each row execute procedure set_updated_at();
drop trigger if exists announcements_updated_at on club_announcements;
create trigger announcements_updated_at before update on club_announcements for each row execute procedure set_updated_at();
drop trigger if exists events_updated_at on club_events;
create trigger events_updated_at before update on club_events for each row execute procedure set_updated_at();

-- Do not insert plain-text passwords. The Node.js API writes scrypt hashes to users.password_hash.
-- Student registration always creates role = 'student'. Create presidents manually:
-- Club president assignment example (replace UUID values):
-- update users set role = 'club_president' where id = 'USER_UUID';
-- insert into club_memberships (club_id, user_id, membership_role, status)
-- values ('CLUB_UUID', 'USER_UUID', 'president', 'approved');
