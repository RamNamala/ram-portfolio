-- Portfolio schema: projects, contact messages, admin allow-list, image bucket.
-- Security model (PROMPT.md §8):
--   * RLS on every table.
--   * Public (anon) can read only published projects.
--   * Only the admin (email listed in private.admins) can write projects,
--     read/delete messages and write images. The app also checks ADMIN_EMAIL
--     in proxy.ts and in every server action.
--   * contact_messages has no anon insert policy: inserts happen only in a
--     server action using the service-role key, after Zod + honeypot +
--     rate-limit checks.

-- ---------------------------------------------------------------------------
-- Admin allow-list (kept in a non-exposed schema)
-- ---------------------------------------------------------------------------
create schema if not exists private;

create table if not exists private.admins (
  email text primary key check (email = lower(email))
);

-- Is the current JWT the admin? SECURITY DEFINER so policies can read the
-- private table without exposing it through the Data API.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique
                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null check (char_length(title) between 1 and 120),
  summary       text not null check (char_length(summary) between 1 and 200),
  body_md       text not null default '',
  "order"       integer not null default 100,
  status        text not null default 'shipped'
                  check (status in ('shipped', 'in-progress', 'archived')),
  category      text[] not null default '{}'
                  check (category <@ array['AI Platform','Agents','Full-stack','ML/CV','Academic']::text[]
                         and cardinality(category) >= 1),
  tags          text[] not null default '{}',
  featured      boolean not null default false,
  published     boolean not null default false,
  award         text,
  role          text,
  team_size     integer check (team_size is null or team_size between 1 and 50),
  repo_url      text check (repo_url is null or repo_url ~ '^https?://'),
  demo_url      text check (demo_url is null or demo_url ~ '^https?://'),
  cover_path    text not null default '',
  gallery_paths text[] not null default '{}',
  metrics       jsonb not null default '[]'::jsonb
                  check (jsonb_typeof(metrics) = 'array'),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.projects is
  'Portfolio projects. Never store teammate names here (privacy rule).';

create index if not exists projects_published_order_idx
  on public.projects (published, "order");

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects: public reads published" on public.projects;
create policy "projects: public reads published"
  on public.projects for select
  to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "projects: admin inserts" on public.projects;
create policy "projects: admin inserts"
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "projects: admin updates" on public.projects;
create policy "projects: admin updates"
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "projects: admin deletes" on public.projects;
create policy "projects: admin deletes"
  on public.projects for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 100),
  email      text not null check (char_length(email) between 3 and 200),
  message    text not null check (char_length(message) between 1 and 5000),
  -- SHA-256 of (IP + server salt); used only for the per-IP rate limit.
  ip_hash    text,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_ip_recent_idx
  on public.contact_messages (ip_hash, created_at desc);

alter table public.contact_messages enable row level security;
-- No insert policy on purpose: only the server action (service role) inserts.

drop policy if exists "messages: admin reads" on public.contact_messages;
create policy "messages: admin reads"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists "messages: admin deletes" on public.contact_messages;
create policy "messages: admin deletes"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: project-images (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  5242880, -- 5 MB
  array['image/webp', 'image/png', 'image/jpeg', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "project-images: admin inserts" on storage.objects;
create policy "project-images: admin inserts"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "project-images: admin updates" on storage.objects;
create policy "project-images: admin updates"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'project-images' and public.is_admin())
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "project-images: admin deletes" on storage.objects;
create policy "project-images: admin deletes"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-images' and public.is_admin());
-- Public read comes from the bucket being public (served via the public URL);
-- no select policy is needed for anon.
