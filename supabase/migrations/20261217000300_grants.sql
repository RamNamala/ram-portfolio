-- Explicit table privileges for the Data API roles. Newer Supabase projects
-- do not auto-grant on new public tables, so RLS alone isn't enough: a role
-- needs the table privilege AND a passing policy.
--   anon           → read projects (policy limits to published)
--   authenticated  → read/write projects, read/delete messages (policies limit to admin)
--   service_role   → full access (bypasses RLS; server-only key)
-- anon gets NO privilege on contact_messages: inserts go through the server
-- action with the service role.

grant usage on schema public to anon, authenticated, service_role;

grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;
grant all on table public.projects to service_role;

grant select, delete on table public.contact_messages to authenticated;
grant all on table public.contact_messages to service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
