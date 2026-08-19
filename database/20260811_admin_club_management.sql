-- Adds the administrator role and the only new club field required for
-- activity areas. It does not promote any user automatically.
alter type user_role add value if not exists 'admin';
alter table clubs add column if not exists activities text;

-- Bootstrap one administrator manually, after selecting the intended account:
-- update users set role = 'admin' where email = 'you@example.com';
