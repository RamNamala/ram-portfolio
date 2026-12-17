@AGENTS.md

# Ram Kishore Namala: portfolio site

This is the personal portfolio that markets Ram for **AI Engineer / Agentic AI Engineer / Forward Deployed AI Engineer** roles. It's built in phases from `PROMPT.md`. The decisions in `docs/design-brief.md` and the section "Decisions that override PROMPT.md" below take precedence over `PROMPT.md`.

## Priority order (decides layout, space and motion budget)
1. **Professional experience** (Aetna → OpenText → NIELIT) is the star and gets the most motion polish.
2. **Projects** come second. The current engineering projects are featured; more are added from `/admin`.
3. **Background** (B.Tech, M.S., peer mentoring, college wins) is supporting context only: compact, quiet, near the bottom, with a fade-in only. No hero treatment, no detail pages, no award banners.

## Non-negotiables
- **Truthfulness.** Use only facts from `PROMPT.md` and `_source/`. Never invent metrics, tech, awards or titles. Keep metrics exactly as the resumes state them. If a fact isn't sourced, leave it out.
- **Content is data.** Nothing is hardcoded in components.
  - Projects live in Supabase.
  - Roles, background, skills, certs and the profile live in typed `content/*.ts` files, validated by `lib/schemas.ts`.
- **Never down.** Supabase (free plan) may pause. The public pages must render from cache or `content/snapshot/projects.json` regardless.

## Privacy rules (apply everywhere)
- **No teammate names, anywhere:** text, alt text, captions, metadata, JSON-LD, file names or images. Use "my team" or "a team of N". Ram can be named.
- **No roll numbers or student IDs.**
- **No phone number** on the public site or in the public resume PDF.
- **No dates in the education/background area:** no years, semesters, event dates or durations. Work-experience dates are fine.
- **No proof images** (results screenshots, posters, deck slides). Awards are text only.
- **`_source/` is git-ignored and must never be committed or deployed.** Only processed, privacy-safe output goes in `public/`.
- `pnpm privacy:scan` checks the source and `public/`, and runs automatically before `pnpm build`.
  - The terms live in `scripts/privacy-terms.local.json` (git-ignored) or the `PRIVACY_TERMS_JSON` secret in CI.
  - **Never** write those terms into a committed file.

## Decisions that override PROMPT.md
- **One resume PDF:** `public/resume/ram-kishore-namala-ai-engineer.pdf`.
  - It's compiled from `resume/ram-kishore-namala-ai-engineer.tex`, a single "AI Engineer" merge of the three `_source` resumes, with no phone number.
  - The hero has one plain "Download resume" button (no ▾ menu).
- **Academic projects (Fresh Farms, I-MACH):** a hand-built SVG diagram plus text. I-MACH's two real outputs are quoted as text. No photos, screenshots or slides.
- **I-MACH:** don't say inference ran on an RTX 2060. The run log shows TensorFlow skipped the GPU (missing CUDA libraries). Say "ran locally". The do-not-claim list in PROMPT.md §3 still applies.
- **Design:** amber accent (`--signal`), Geist + IBM Plex Mono, embedding **point cloud** as the hero 3D. No 3D keyboard.

## Stack
- **Framework:** Next.js 16.5 (App Router, **Cache Components on**), React 19, TypeScript strict, pnpm.
- **Styling:** Tailwind CSS v4 with tokens in `app/globals.css` (`@theme inline`), shadcn/ui (base-ui flavor, `components/ui/`).
- **Animation and 3D:** Motion (`motion/react`), GSAP + ScrollTrigger, Lenis (driven by GSAP's ticker; both lazy-loaded after first paint via `lib/scroll-stack.ts`), plain `three` (named imports) + `maath` for the hero 3D, lazy and client-only. R3F/drei were dropped in Phase 7 to keep the 3D chunk under 180 KB gzipped (it is ~130 KB).
- **Data and forms:** Zod v4 (`lib/schemas.ts`), next-themes (dark by default).
- **Back end:** Supabase (`@supabase/ssr`, migrations in `supabase/migrations/`), Resend, `sharp` (admin image conversion).
- **Tooling:** Playwright, ESLint, Prettier.
- **Approved extras** beyond PROMPT.md §5: `maath`, `sharp`. **Ask before adding anything else.**

### Next.js 16 specifics (read `node_modules/next/dist/docs/` before writing framework code)
- **ISR uses Cache Components.** Data functions use `'use cache'` + `cacheLife(...)` + `cacheTag('projects')`. Admin saves call `revalidateTag('projects')` and `revalidatePath(...)`. There is no `export const revalidate`.
- Request-time APIs (`cookies()`, `headers()`) must sit inside `<Suspense>`.
- **Middleware is now `proxy.ts`.**

## Folder conventions
```
app/                routes (home, /projects, /projects/[slug], /resume, /admin, llms.txt, sitemap, robots)
components/ui/      shadcn primitives (generated; keep edits minimal)
components/site/    nav, footer, theme toggle, shared site chrome
components/sections/ home sections (hero, impact, experience, projects, skills, certs, background, contact)
components/motion/  motion helpers built on lib/motion.ts
components/three/   three.js hero scene + 2D canvas fallback (client-only, lazy)
content/            typed content files + snapshot/projects.json
lib/                schemas.ts, motion.ts, data layer (projects.ts), supabase clients, utils
scripts/            privacy-scan.mjs, snapshot, seed
supabase/           migrations/, seed
docs/               reference-notes.md, design-brief.md, ADDING-CONTENT.md
resume/             merged resume .tex source (no phone number)
```
Keep components small and typed: **no `any`**. All data is parsed with the Zod schemas at the boundary.

## Data model
- The **`projects`** table (`lib/schemas.ts → projectSchema`) has: `slug`, `title`, `summary`, `body_md`, `order`, `status`, `category[]`, `tags[]`, `featured`, `published`, `award`, `role`, `team_size`, `repo_url`, `demo_url`, `cover_path`, `gallery_paths[]`, `metrics[]` and timestamps. There is never a teammate-name field.
- **`contact_messages`** has `name`, `email`, `message` and `created_at`. Inserts go only through a server action, with the honeypot and a per-IP rate limit.
- **Storage bucket `project-images`:** public read, write by the admin only.
- **Row Level Security:**
  - The public can read only `published = true` projects.
  - Only `ADMIN_EMAIL` can write projects or read messages.
  - The admin check runs in `proxy.ts`, in every server action and in RLS.
- **The service-role key is server-only.**

## Never-down design
- Public pages read projects through the cached data layer (`'use cache'`, about 1 h `cacheLife`), never once per request.
- If Supabase errors or is paused, the data layer falls back to `content/snapshot/projects.json` and logs a warning.
- `pnpm snapshot` refreshes the snapshot; commit it after changing projects.
- A weekly GitHub Action pings Supabase and fails visibly if it's paused.

## Motion system (`lib/motion.ts`; specs in `docs/design-brief.md`)
- Lenis runs on GSAP's ticker, and `ScrollTrigger.update` runs on every Lenis scroll.
- GSAP and Lenis load on idle through `loadScrollStack()` (`lib/scroll-stack.ts`); wrap GSAP work in `gsap.context(...)` and `revert()` it on unmount. `@gsap/react` was dropped in Phase 11 to keep GSAP off the critical path.
- Above-the-fold reveals use the CSS-only `MaskIn` / `.rise-in` (no hydration wait); JS reveals (`Reveal`, `MaskText`) are for content below the fold.
- One perf/motion profile hook feeds `MotionConfig`.
- **Guardrails:**
  - Under `prefers-reduced-motion`: no Lenis, 3D motion, parallax, preloader, tilt or custom cursor. Simple fades only.
  - Only `transform` and `opacity` animate, so there's no layout shift.
  - The 3D chunk loads via `next/dynamic({ ssr:false })` and must not block LCP. Hero text is server-rendered.
  - Mobile or low-power devices get the 2D canvas fallback.
- **Targets:** Lighthouse mobile Performance ≥ 90; Accessibility, Best Practices and SEO ≥ 95; LCP < 2.5 s; CLS < 0.1.
- **Accessibility:** WCAG AA contrast, full keyboard navigation, visible focus, alt text on every image, landmarks.
- **No telemetry or third-party tracking** except the optional Vercel Analytics. Never copy reference-repo analytics code (see `docs/reference-notes.md` §5).

## Working rules
- Work in phases. After each phase:
  - run `pnpm lint`, `pnpm typecheck` and `pnpm build`
  - check the dev server
  - commit with a clear message
  - stop and summarize
- Git identity for this repo is Ram Kishore Namala <ramkishorenamala@gmail.com>. Push to GitHub only when Ram asks.

## Deployment
- GitHub: `RamNamala/ram-portfolio` (public). Vercel project `ram-portfolio`, deployed on every push to `main`.
- Live address: **https://ram-namala.vercel.app** (`ram-portfolio.vercel.app` belongs to someone else). `NEXT_PUBLIC_SITE_URL` in Vercel must match it; it's baked in at build time, so redeploy after changing it.
- Vercel env (Production + Preview): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `PRIVACY_TERMS_JSON` (the build fails without it); optional `RESEND_API_KEY`, `CONTACT_NOTIFY_TO`, `RESEND_FROM`.
- Supabase Auth URL configuration lists the live `/auth/callback` and the localhost one.
- `E2E_BASE_URL=https://ram-namala.vercel.app pnpm test:e2e` runs the Playwright suite against the live site.
- Never commit secrets, and never print keys in chat.
