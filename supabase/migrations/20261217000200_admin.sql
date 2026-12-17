-- The single admin allowed to write via RLS. Must match ADMIN_EMAIL in the
-- app's environment (the app checks ADMIN_EMAIL too; both must agree).
-- To change the admin: set ADMIN_EMAIL in .env.local, then run `pnpm admin:set`
-- (keeps the address out of git). This seed row is only the initial value.
insert into private.admins (email)
values ('ramkishorenamala@gmail.com')
on conflict (email) do nothing;
