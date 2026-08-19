
create schema if not exists private;
revoke all on schema private from public;

do $$ begin
  create type public.app_role as enum ('student', 'club_president', 'adviser', 'university_admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.membership_role as enum ('member', 'president');
exception when duplicate_object then null;
end $$;

alter table public.profiles add column if not exists role public.app_role not null default 'student';

-- A client must never be able to promote itself by writing profiles.role.
revoke update on public.profiles from authenticated;
grant update (first_name, last_name, school, email, phone) on public.profiles to authenticated;

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  logo_url text,
  cover_url text,
  email text,
  phone text,
  social_links jsonb not null default '{}'::jsonb,
  meeting_schedule text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  membership_role public.membership_role not null default 'member',
  status text not null default 'pending' check (status in ('pending', 'active', 'rejected', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (club_id, user_id)
);

create table if not exists public.club_announcements (
  id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id) on delete cascade,
  title text not null, body text not null, status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.club_events (
  id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id) on delete cascade,
  title text not null, description text, starts_at timestamptz not null, ends_at timestamptz,
  location text, capacity integer check (capacity is null or capacity > 0), status text not null default 'draft' check (status in ('draft', 'published', 'cancelled')),
  qr_checkin_enabled boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.event_attendances (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.club_events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade, checked_in_at timestamptz, created_at timestamptz not null default now(), unique(event_id, user_id)
);

create table if not exists public.club_assets (
  id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id) on delete cascade,
  asset_type text not null check (asset_type in ('image', 'video')), album_name text, storage_path text not null, caption text, created_at timestamptz not null default now()
);

create table if not exists public.club_documents (
  id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id) on delete cascade,
  title text not null, document_type text not null default 'other', storage_path text not null, created_at timestamptz not null default now()
);

create index if not exists club_memberships_user_club_idx on public.club_memberships(user_id, club_id);
create index if not exists club_memberships_president_idx on public.club_memberships(club_id) where membership_role = 'president' and status = 'active';
create index if not exists club_events_club_idx on public.club_events(club_id, starts_at);
create index if not exists club_announcements_club_idx on public.club_announcements(club_id, published_at);

create or replace function private.is_student()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'student')
$$;

create or replace function private.is_club_president_of(target_club_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_memberships m join public.profiles p on p.id = m.user_id
    where m.club_id = target_club_id and m.user_id = (select auth.uid())
      and m.membership_role = 'president' and m.status = 'active' and p.role = 'club_president'
  )
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists clubs_updated_at on public.clubs;
create trigger clubs_updated_at before update on public.clubs for each row execute procedure public.set_updated_at();
drop trigger if exists memberships_updated_at on public.club_memberships;
create trigger memberships_updated_at before update on public.club_memberships for each row execute procedure public.set_updated_at();
drop trigger if exists announcements_updated_at on public.club_announcements;
create trigger announcements_updated_at before update on public.club_announcements for each row execute procedure public.set_updated_at();
drop trigger if exists events_updated_at on public.club_events;
create trigger events_updated_at before update on public.club_events for each row execute procedure public.set_updated_at();

alter table public.clubs enable row level security;
alter table public.club_memberships enable row level security;
alter table public.club_announcements enable row level security;
alter table public.club_events enable row level security;
alter table public.event_attendances enable row level security;
alter table public.club_assets enable row level security;
alter table public.club_documents enable row level security;
grant select, insert, update, delete on public.clubs, public.club_memberships, public.club_announcements, public.club_events, public.event_attendances, public.club_assets, public.club_documents to authenticated;

create policy "Students view clubs, presidents view only their club" on public.clubs for select to authenticated using ((select private.is_student()) or (select private.is_club_president_of(id)));
create policy "Presidents update only their club" on public.clubs for update to authenticated using ((select private.is_club_president_of(id))) with check ((select private.is_club_president_of(id)));
create policy "Members view own membership, presidents view own club members" on public.club_memberships for select to authenticated using (user_id = (select auth.uid()) or (select private.is_club_president_of(club_id)));
create policy "Students apply themselves" on public.club_memberships for insert to authenticated with check (user_id = (select auth.uid()) and membership_role = 'member' and status = 'pending' and (select private.is_student()));
create policy "Presidents manage only their club memberships" on public.club_memberships for update to authenticated using ((select private.is_club_president_of(club_id))) with check ((select private.is_club_president_of(club_id)));
create policy "Presidents remove only their club memberships" on public.club_memberships for delete to authenticated using ((select private.is_club_president_of(club_id)));
create policy "Read announcements by permitted club scope" on public.club_announcements for select to authenticated using ((select private.is_student()) or (select private.is_club_president_of(club_id)));
create policy "Presidents manage announcements of own club" on public.club_announcements for all to authenticated using ((select private.is_club_president_of(club_id))) with check ((select private.is_club_president_of(club_id)));
create policy "Read events by permitted club scope" on public.club_events for select to authenticated using ((select private.is_student()) or (select private.is_club_president_of(club_id)));
create policy "Presidents manage events of own club" on public.club_events for all to authenticated using ((select private.is_club_president_of(club_id))) with check ((select private.is_club_president_of(club_id)));
create policy "Users view own attendance, presidents view own club attendance" on public.event_attendances for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.club_events e where e.id = event_id and (select private.is_club_president_of(e.club_id))));
create policy "Students join events as themselves" on public.event_attendances for insert to authenticated with check (user_id = (select auth.uid()) and (select private.is_student()));
create policy "Presidents manage own club attendance" on public.event_attendances for update to authenticated using (exists (select 1 from public.club_events e where e.id = event_id and (select private.is_club_president_of(e.club_id)))) with check (exists (select 1 from public.club_events e where e.id = event_id and (select private.is_club_president_of(e.club_id))));
create policy "Presidents manage own club gallery" on public.club_assets for all to authenticated using ((select private.is_club_president_of(club_id))) with check ((select private.is_club_president_of(club_id)));
create policy "Presidents manage own club documents" on public.club_documents for all to authenticated using ((select private.is_club_president_of(club_id))) with check ((select private.is_club_president_of(club_id)));

