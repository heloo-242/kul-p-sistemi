alter table club_announcements add column if not exists expires_at timestamptz;
create index if not exists club_announcements_active_idx on club_announcements(status, published_at, expires_at);
