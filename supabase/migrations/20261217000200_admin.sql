-- The single admin allowed to write via RLS. Must match ADMIN_EMAIL in the
-- app's environment (the app checks ADMIN_EMAIL too; both must agree).
-- To change the admin: add a new migration that updates this row.
insert into private.admins (email)
values ('ramkishorenamala@gmail.com')
on conflict (email) do nothing;
