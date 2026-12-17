
## PROMPT START

You're building my personal portfolio website from scratch in this folder. Work in phases (Section 8). Show me a plan first and wait for my approval before writing code. After each phase, run the dev server and a production build, fix any errors, and give me a short summary.

### 1. Goal and priorities

This site markets me for **AI Engineer / Agentic AI Engineer / Forward Deployed AI Engineer** roles. A recruiter or hiring manager should, within 30 seconds, see who I am, my strongest production metrics, my featured projects, and a resume download.

**Priority order (this decides layout, space and motion budget):**
1. **Professional experience** (from my resumes): the star of the site.
2. **Projects**: the second star. Current engineering projects are featured; more get added over time.
3. **Journey / background** (B.Tech, peer mentoring, college awards, degrees): **supporting context only**. Keep it compact, understated and near the bottom. No big hero treatment, no dedicated detail pages, no oversized award banners.

Two non-negotiables:
- **Content is data.** Nothing is hardcoded in components. **Projects live in Supabase**, so I can add or edit them from a private `/admin` page in the browser without touching code. Roles, background, skills and certifications rarely change, so they live in typed content files in the repo.
- **The live site must never go down because of the database.** Supabase's free plan pauses a project after about a week of low activity. Pages must be statically generated / ISR-cached on Vercel, and they must fall back to a committed JSON snapshot if Supabase can't be reached (details in Section 8).
- **Truthfulness.** Use only facts from this prompt and the files in `_source/`. Never invent metrics, tech, awards or titles. Where this prompt and a source file disagree, this prompt wins.

### 2. Privacy rules for the site (apply them everywhere)

- **No team member names anywhere.** That covers page text, alt text, captions, metadata, JSON-LD, file names and images. Refer to teammates only as "my team" or "a team of N". I can be named.
- **No roll numbers / student IDs** anywhere.
- **No dates in the education/journey area:** no graduation years, no start/end years, no semesters, no event dates. Order items by sequence only. (Work-experience dates from the resume stay, because they're part of my resume.)
- **Images:** before using any proof image or slide (results screenshots, poster, deck slides), crop or blur out other students' names, all roll numbers, and any browser/taskbar chrome. Skip a slide entirely if it's mainly a team/names slide (e.g. the "TEAM" slide in the hackathon deck). Show me the processed images in the phase summary.
- Phone number: keep it off the public site.

### 3. Source material

Read every file in `_source/`. Extract text from the `.pptx` files with `python-pptx` and from the PDFs with `pdftotext`/`pypdf`. Pull images out of the decks and PDFs as candidate visuals (`python-pptx` image blobs, `pdfimages`). Save the good ones to `public/images/...` as optimized WebP, after applying the privacy rules.

**Identity**
- Name: Ram Kishore Namala · Location: Dallas, TX
- Email: ramkishorenamala@gmail.com
- LinkedIn: linkedin.com/in/ramkishore-namala · GitHub: github.com/RamNamala
- Headline: AI / ML Engineer — LLM platforms, agentic systems, production RAG
- Resume downloads: three PDFs (AI/ML Platform, Agentic AI, Forward Deployed), compiled from the `.tex` files with `tectonic` or `latexmk` if available. If not, leave placeholders in `public/resume/` and tell me.

**Resume corrections (these override the .tex files; apply them in the .tex files too so the PDFs match)**
- First role title: **Associate Software Engineer** at NIELIT, not "Software Engineer".
- NIELIT dates: **May 2021 – Dec 2021**, not Nov 2021.

**Experience (newest first; titles, dates and bullets come from the resumes): THE MAIN SECTION**
1. Aetna, Hartford, CT — AI Engineer — Aug 2025 – Present
2. OpenText, Hyderabad — AI Engineer — Jan 2022 – Jun 2024
3. NIELIT, India — Associate Software Engineer — May 2021 – Dec 2021

On the site, don't paste resume bullets as-is. For each role, write:
- a 1–2 sentence summary of what I owned
- 3–4 impact highlights, each built around one metric that appears in the resumes (Aetna: P95 latency 1.85s → 1.14s, >30% lower token/compute spend, 45,000+ daily requests, 250,000+ documents, 1,200+ golden eval cases. OpenText: 650+ req/s at 99.9% uptime, 1.8M+ documents, >93% macro-F1 across 35+ taxonomies, 480ms → 280ms, 3 weeks → 4 days. NIELIT: 6 sources / 28,500+ records, ~90% precision/F1)
- a tech-tag row
- an expandable "Full details" drawer that holds the complete bullets

The three resumes frame Aetna differently (platform / agentic / forward-deployed). On the site, combine them into one strong, honest description; don't stack all three framings. Keep all metrics exactly as written.

**Projects (current): FEATURED**
- **Zero-Trust AI Control Plane**: github.com/RamNamala/zero-trust-ai-control-plane. Multi-provider AI gateway: JWT/RBAC, rate limiting, MCP tool routing, reversible PII redaction, timeout/failover; 348 automated tests in GitHub Actions CI.
- **Agentic RAG Microservice**: github.com/RamNamala/Policy-rag-agent. FastAPI + four-node LangGraph StateGraph + FAISS + Pydantic, grounded citations.
- **AI-Assisted Desktop Workflow & Tracking App**: Tauri 2, React, TypeScript, Tailwind, SQLite, structured LLM capture parsing. No public repo link for now (just leave the link off; I'll add it later from /admin).
- At build time, use the GitHub API to pull stars, last-commit date and primary language for any project with a public repo (ISR, revalidate daily). Fail gracefully if the call fails.

**Projects (academic): in `/projects` under the "Academic" category, NOT featured on the home page**

*Fresh Farms — Stubble Management Platform* (won 1st place at the KL University Hyderabad hackathon; **I led the team**, 5 members)
- Problem (assigned to our team at the event, Agriculture theme): farmers in North India burn crop stubble, which drives air pollution and degrades soil, while many industries can use stubble (fodder, bio-power, packaging, fertilizer, paper, mushroom cultivation).
- What we built: a marketplace connecting farmers and industry buyers so stubble gets sold and moved instead of burned. Flow: Farmer → Warehouse → Consumer.
- Three role-based modules with separate sign-up/login and dashboards: **Farmer** (list/manage stubble, payment management), **Consumer** (browse farmers, book stubble, arrange transport), **Admin** (validate farmers and consumers, control all bookings and transactions).
- Stack: Python, Django (auth, ORM, templates), SQLite, HTML/CSS/Bootstrap.
- Judged by an Enterprise Architect from Intel. Don't state the hackathon's duration or date.
- Visuals: architecture/flow diagram (rebuild it as SVG/Mermaid), selected UI screenshots from the documentation PDF, and the cropped results screenshot as a small proof thumbnail.

*I-MACH — Image Captioning with a CNN-LSTM* (won 1st place at the KL University Hyderabad Project Expo; team of 3)
Use **the implementation in the report's Jupyter notebook (pages 15–20 of `DS_Project_Report.pdf`)** as the ground truth for technical details:
- Encoder: **Xception pretrained on ImageNet** (Keras, `include_top=False`, global average pooling) → 2048-d image feature; images resized to 299×299. Features are pre-extracted once and cached.
- Image branch: Dropout(0.5) → Dense(256, ReLU).
- Text branch: Embedding(256, mask_zero) → Dropout(0.5) → LSTM(256).
- Decoder: the two branches are merged by addition → Dense(256, ReLU) → softmax over the vocabulary (7,577 tokens). Captions are wrapped in `<start>`/`<end>` tokens, max length 32.
- Data: **Flickr8k** (8,092 images × 5 captions), 6,000 images for training. Caption cleaning: lowercasing, punctuation removal, dropping numeric and single-character tokens; Keras Tokenizer.
- Training: Adam optimizer, categorical cross-entropy, a custom Python data generator, 10 epochs, a checkpoint saved per epoch. Inference ran locally on a GeForce RTX 2060.
- Real model outputs (use these as the demo examples): *"motorcycle racer is riding on the track"* and *"black dog is running through the water"*.
- Stack: Python, Keras/TensorFlow, NumPy, Pillow, tqdm, Jupyter.
- Motivation: accessibility for visually impaired users, photo search.
- **Do not claim** any of the following. They come from the report's literature-review sections and the poster template, not from our implementation: a GRU variant, Caffe, MATLAB, Tesla K40c, MSCOCO training, GoogLeNet/VGGNet/AlexNet comparisons, BLEU/METEOR/CIDEr scores, dropout or LSTM-depth sweeps, or "novel contribution" findings. Also don't use the COCO example grids on report pages 21–22; they aren't our outputs.
- Visuals: a clean SVG/Mermaid diagram (image → Xception → 2048-d → Dense 256 ⊕ text → Embedding → LSTM 256 → Dense → softmax → caption) and the two real examples (image + generated caption).

**Journey / background: SUPPORTING, COMPACT**
- B.Tech, Computer Science & Engineering, KL University (Koneru Lakshmaiah), Hyderabad
  - Peer Mentor: Data Science & Big Data Analytics; Graph & Web Analytics
  - 1st place, Hackathon (team lead) → links to the Fresh Farms project
  - 1st place, Project Expo → links to the I-MACH project
- M.S., Computer Science, University of Central Missouri, GPA 3.8/4.0
- No dates, no semesters, no student counts.

**Certifications**
- Microsoft Certified: Azure AI Engineer Associate (AI-102)
- AWS Certified Machine Learning Engineer – Associate (In Progress)

**Skills**: group them the way the resumes do (Languages & APIs · ML/Retrieval/LLM · Agents & Evals · Data/Infra/MLOps · Full-stack). Only include skills that appear in the resumes.

### 4. Study the reference repos first and mine them for tools and techniques

I picked these three repos specifically for their animation, 3D and UI techniques. Use them as your main technical reference. Clone each one into `/tmp/refs/` (outside this project) and go through them properly:

- `https://github.com/Naresh-Khatri/3d-portfolio`: interactive 3D skills keyboard (React Three Fiber / Three.js, see `src/components/keyboard/keyboard-scene.tsx`), GSAP + Framer Motion together, Lenis smooth scroll, shadcn/ui + Aceternity UI effects, space-particle background, typed content in `src/data/config.ts`, `projects.tsx` and `constants.ts`.
- `https://github.com/5araang/nextjs-cinematic-portfolio`: cinematic GSAP ScrollTrigger sequences, scroll-scrubbed video, 3D-tilt profile card, Lenis, Tailwind v4 CSS-variable theming, strong SEO (JSON-LD `Person`/`SoftwareSourceCode`, dynamic sitemap, `llms.txt`).
- `https://github.com/azharthegeek/ai-engineer-portfolio-website`: AI-engineer framing, section ideas, and whatever animation/UI libraries it uses.

**For each repo, do all of the following:**
1. Read `package.json` and list **every** animation, 3D, scroll, UI-effect and utility library with its version (e.g. gsap, @gsap/react, motion/framer-motion, lenis, three, @react-three/fiber, @react-three/drei, @react-three/postprocessing, Aceternity/Magic UI components, split-type, etc.).
2. Open the components behind the best effects (hero, keyboard/3D scene, scroll sequences, tilt cards, particles, cursor, page transitions, preloader) and work out how each one is built: which library, which hooks, how GSAP is tied to Lenis, how they lazy-load 3D, how they handle mobile and reduced motion.
3. Run each repo locally if it installs cleanly, so you can see the effects in motion before deciding.

**Then write `docs/reference-notes.md` containing:**
- A table: *Library / technique → which repo → what it does there → where we'll use it on my site → Adopt / Adapt / Skip (and why)*
- The top 8–10 effects worth bringing over, each mapped to a specific section of my site (Section 6), with the best ones going to Experience and Projects
- Anything to avoid (heavy bundles, effects that hurt Lighthouse, features we don't need like Supabase admin dashboards, realtime multiplayer, or zombie games)

**Reuse rules:**
- Check each repo's `LICENSE`. Code under MIT may be **adapted**: rewrite it into our structure and types, keep the original copyright notice for anything substantial, and list every source in `CREDITS.md`. If a repo has no license or a restrictive one, take ideas only and write the code fresh.
- **Never** copy their personal content, images, 3D models, fonts or branding. Build our own 3D assets or use properly licensed ones.
- **Don't carry over any telemetry or "phone home" code.** The Naresh-Khatri README says a deployed copy reports its hostname to the author, so find that code and make sure nothing like it ends up in my site. No third-party tracking apart from what Section 5 allows.
- Don't run any repo's install scripts or build from inside this project folder; keep them in `/tmp/refs/`.

Any library you choose to adopt from the refs counts as approved for Section 5. List them in the Phase 1 plan so I can see them before you install.

### 5. Tech stack

- **Next.js (latest stable, App Router) + React + TypeScript (strict)**, pnpm
- **Tailwind CSS v4** with CSS variables for design tokens; **shadcn/ui** for primitives
- **Motion (Framer Motion)** for component and layout animation; **GSAP + ScrollTrigger** for scroll-choreographed sequences; **Lenis** for smooth scrolling, synced with ScrollTrigger
- **React Three Fiber + drei** for the 3D hero (lazy-loaded, client-only)
- **Markdown rendering** for case-study bodies (`react-markdown` + `remark-gfm` + `rehype` plugins, or `next-mdx-remote`), with **Zod** schemas validating all data
- **Mermaid** (themed to match the site) or hand-built SVG components for architecture diagrams
- **next-themes** (dark by default, light available), **next/font** (one display font plus one mono font for tech tags)
- **Supabase (free plan)**: Postgres for projects and contact messages, Supabase Auth (magic-link email login) for the admin, Supabase Storage for project images. Use `@supabase/ssr` and the Supabase CLI for migrations (`supabase/migrations/*.sql`, committed to git).
- **Resend** for contact-form email notifications (env var `RESEND_API_KEY`; if it's missing, still save the message to Supabase and show a `mailto:` link)
- **Hosting: Vercel (Hobby plan)**, connected to my GitHub repo so every push to `main` auto-deploys and every branch gets a preview URL
- **Vercel Analytics** (optional), native sitemap, OG images generated with `next/og`
- ESLint + Prettier; **Playwright** smoke tests; Lighthouse CI in GitHub Actions

### 6. Information architecture

Single-page home with anchored sections, in this order:

1. **Hero**: name, headline, a one-line value statement, CTAs (View work · Download resume ▾ · Contact). 3D centerpiece behind or beside it.
2. **Impact strip**: 4–6 animated count-up stats from **professional** metrics only (e.g. 45K+ daily requests, 250K+ docs indexed, 38% lower P95 latency, >30% lower AI spend, 1.8M+ documents classified, 650+ req/s at 99.9% uptime).
3. **Experience** (signature section): a scroll-driven career timeline, Aetna → OpenText → NIELIT. The progress line draws as you scroll, role cards reveal with their metrics, and the full-details drawers expand. This section gets the most motion polish.
4. **Featured Projects**: bento grid of the current projects. Cards show cover, title, one-liner, tags, badges (⭐ GitHub stars / 🟢 Live / 🚧 In progress), and links. A "View all projects →" link to `/projects`.
5. **Skills**: interactive 3D or animated skill visualization plus a plain-text accessible list.
6. **Certifications**: a small row of badges.
7. **Background**: one compact, quiet section (e.g. two small cards: B.Tech and M.S.). The B.Tech card lists Peer Mentor and the two 1st-place wins as short lines, each win linking to its academic project page. Subtle fade-in only, no big animation, no dates.
8. **Contact**: form, email, LinkedIn, GitHub.

Routes: `/projects` (all projects, filter chips: AI Platform · Agents · Full-stack · ML/CV · Academic), `/projects/[slug]` (case study), `/resume` (inline PDF viewer and downloads), plus `not-found`, `sitemap.xml`, `robots.txt` and `llms.txt` (a plain-text summary of me for AI agents and recruiters' tools; it follows the same privacy rules).

**Case study template** (`/projects/[slug]`): Problem → My role → Approach/Architecture (diagram) → Key decisions & trade-offs → Results/metrics → Tech → Gallery → Links → Next project. Current projects get full case studies. The two academic projects get a shorter version of the same template, with a small award line near the top.

### 7. Visual design and motion

**Direction**: "Precision instrument." Dark, deep-navy/near-black base, one electric accent (e.g. cyan or a warm amber; pick one and justify it), subtle grain, crisp grid lines, mono-font labels like system readouts. It should feel engineered, not like a template. Load the `frontend-design` skill if available and follow it.

**Motion system** (define once in `lib/motion.ts` and reuse everywhere):
- Lenis smooth scroll, with ScrollTrigger driven from Lenis's RAF
- Section reveals: staggered fade/slide-up, with mask reveals for headings
- Hero: name revealed letter by letter, headline typed like "streaming tokens" (a nod to LLMs)
- Experience timeline: SVG path drawn with `stroke-dashoffset` tied to scroll; role cards pop in; metrics count up as each card enters
- Stats: count-up on enter
- Project cards: 3D tilt + spotlight cursor glow on hover; shared-layout (`layoutId`) transition from card to case-study page
- Custom cursor (desktop only) that grows over interactive elements; magnetic primary CTAs
- Optional page-load intro: a 1–1.5s "boot sequence" preloader (system lines like `loading models… ok`). Show it only on the first visit per session, and make it skippable.
- Background section: a gentle fade only, so it doesn't compete with Experience and Projects

**3D** (pick ONE as the hero centerpiece, build it well, lazy-load it):
- Option A: an animated **neural-network / embedding point cloud** (instanced spheres + lines) that reacts subtly to cursor and scroll
- Option B: a **3D skills keyboard** where each keycap is a skill and hover/press shows details (inspired by Naresh-Khatri's, built in our own style)
Recommend one in the plan and give reasoning. Put the other on the Skills section only if performance allows.

**Guardrails (required)**
- Respect `prefers-reduced-motion`: turn off Lenis, 3D motion, parallax and the preloader, and keep simple fades
- No layout shift from animations; every animation uses `transform`/`opacity` only
- Mobile: swap the 3D scene for a static poster image or a lightweight 2D canvas on low-power and small screens; detect with `navigator.hardwareConcurrency` and a media query
- Code-split the Three.js bundle (`next/dynamic`, `ssr: false`); the 3D scene must not block LCP
- Targets: Lighthouse ≥ 90 for Performance (mobile), ≥ 95 for Accessibility, Best Practices and SEO; LCP < 2.5s; CLS < 0.1
- WCAG AA contrast, full keyboard navigation, visible focus rings, alt text on every image, semantic landmarks

### 8. Data model, Supabase and admin (this is what makes adding projects easy)

**In the repo (typed files, rarely change):**
```
content/
  profile.ts            # name, headline, links, impact stats, resume files
  experience.ts         # roles (typed array)
  background.ts         # education + peer mentor + academic wins (no dates)
  certifications.ts
  skills.ts
  snapshot/projects.json  # fallback copy of the projects table (see below)
```

**In Supabase (migrations in `supabase/migrations/`):**

`projects` table (also define the same shape as a Zod schema in `lib/schemas.ts` and validate every read and write against it):
```
id uuid pk · slug text unique · title text · summary text (one line for cards)
body_md text (case study in Markdown; supports ```mermaid blocks)
order int (lower = first) · status text check in ('shipped','in-progress','archived')
category text[] (AI Platform | Agents | Full-stack | ML/CV | Academic) · tags text[]
featured bool · published bool (drafts hidden from the public site)
award text null · role text null · team_size int null   -- never team member names
repo_url text null · demo_url text null
cover_path text · gallery_paths text[] · metrics jsonb ([{label, value}])
created_at timestamptz · updated_at timestamptz
```
`contact_messages` table: id, name, email, message, created_at, plus a honeypot/rate-limit check before insert.

Storage bucket `project-images`: public read, write only by the admin.

**Security (required):**
- Row Level Security on every table. Anyone can read `projects` where `published = true`; nobody else can read drafts. Inserts into `contact_messages` go only through a server action. Only the admin user can insert, update or delete projects and read messages.
- The admin is whoever logs in with the email in env var `ADMIN_EMAIL` (magic link). Enforce this in middleware **and** again in every server action and RLS policy; don't rely on hiding the link.
- The Supabase service-role/secret key is used only on the server and never reaches the browser. Keys live in `.env.local` (git-ignored) and in Vercel's environment variables. Commit a `.env.example` with names only.
- Validate the contact form with Zod, add a honeypot field and a simple per-IP rate limit.

**Never-down design (required):**
- Public pages fetch projects at build/revalidation time only (static generation + ISR, `revalidate` about 1 hour), never on every visitor request.
- If Supabase is unreachable (paused or erroring), fall back to `content/snapshot/projects.json` and log a warning. The site must render fully either way. Add a Playwright test that runs with a bad Supabase URL and checks that the home page and project pages still render.
- `pnpm snapshot` exports the published projects into the snapshot file (I'll run it and commit when I change projects). The admin "Save" action should also remind me to run it.
- When I save a project in `/admin`, call `revalidatePath` for `/`, `/projects` and `/projects/[slug]`, so the change goes live in seconds without a redeploy.
- A GitHub Actions workflow runs once a week: it does a tiny read query against Supabase as a health check and fails visibly (so GitHub emails me) if Supabase is paused. Supabase also emails a warning before it pauses a free project, and I can restore it from the dashboard.

**`/admin` (private, not linked from the site, `noindex`):**
- Magic-link login screen
- Projects list: drag to reorder, toggles for featured and published, edit and delete (with a confirm step)
- Project editor: all fields above, a Markdown editor with live preview (including Mermaid), cover and gallery upload to Storage (auto-convert to WebP and resize on the server), a tag input, and a metrics repeater
- Before saving, warn if the text contains any teammate name or roll number from `_source/` (privacy rule)
- Messages inbox for contact-form submissions

**Seeding:** a `supabase/seed.sql` (or `pnpm seed` script) that loads the five projects in Section 3 (three current, two academic), with case-study bodies and images uploaded to Storage. Generate the first `snapshot/projects.json` from it.

Also create:
- `docs/ADDING-CONTENT.md`, which explains in plain steps how to add, edit, feature, reorder and unpublish a project from `/admin`; how to refresh the snapshot; how to add a role in `experience.ts`; and how to restore a paused Supabase project
- a `CLAUDE.md` at the repo root that captures the stack, folder conventions, the data model, the never-down design, the motion system, the guardrails, the **priority order (Section 1)**, the **privacy rules (Section 2)** and the truthfulness rule, so future Claude Code sessions stay consistent

### 9. Build phases

Stop after each phase, summarize it, and list any open questions.

1. **Plan**: read `_source/`, study the refs, write `docs/reference-notes.md` and a short design brief (palette, type, 3D choice, motion plan, section wireframe in ASCII). Wait for my OK.
2. **Scaffold**: Next.js + TS + Tailwind + shadcn + Zod schemas + theme + fonts + layout + nav/footer + `CLAUDE.md` + `.env.example`. Extract assets from `_source/` and apply the privacy rules to every image.
3. **Supabase**: before this phase, stop and tell me exactly what to do (create the free project, which keys to copy into `.env.local`, which redirect URL to allow for magic links). Then write the migrations, RLS policies and storage bucket, the typed data layer with the snapshot fallback, and the seed.
4. **Content**: populate the content files, seed the projects from the facts above, and generate the snapshot. Apply the NIELIT corrections. Compile the resume PDFs.
5. **Sections**: build every home section statically first, responsive and accessible, with no motion yet.
6. **Motion**: Lenis + GSAP ScrollTrigger + Motion system, the Experience timeline choreography, hero token-stream, card interactions, page transitions, reduced-motion fallbacks.
7. **3D**: the chosen hero scene, lazy-loaded, with the mobile/low-power fallback.
8. **Detail pages**: project case studies rendered from `body_md` with Mermaid/SVG diagrams, `/projects` filtering, `/resume`.
9. **Admin**: `/admin` login, project CRUD with image upload, reorder, publish/feature toggles, on-demand revalidation, messages inbox.
10. **SEO and polish**: metadata, OG images per page, JSON-LD (`Person`, `CreativeWork` per project), sitemap (built from published projects), robots (block `/admin`), `llms.txt`, contact form (Supabase + Resend), 404 page, favicon set.
11. **Quality**: Playwright smoke tests (home renders, every project page builds, nav anchors work, reduced-motion mode works, the site renders with Supabase unreachable, `/admin` redirects when logged out). Add an automated check that fails the build if any page or image alt text contains a teammate name or roll number from the source files. Add a Lighthouse CI GitHub Action and the weekly Supabase health-check workflow.
12. **Deploy to Vercel**: give me click-by-click steps. Push the repo to GitHub, import it in Vercel, add the env vars (Production and Preview), add the Vercel URL and my custom domain to Supabase Auth's allowed redirect URLs, and connect a custom domain if I have one. Then run the smoke tests against the live URL.

### 10. Working rules

- Ask me before installing anything not in Section 5 or the approved reference-repo list.
- Commit after each phase with a clear message (I'll push to GitHub myself).
- Keep components small and typed; no `any`.
- If a fact isn't in this prompt or `_source/`, leave it out rather than guessing.
- Never commit secrets. Never print my keys back in chat.
- `_source/` must stay in `.gitignore` and never be committed or deployed. Copy only processed, privacy-safe assets into `public/`.
- At the end, give me a checklist of env vars to set (local and Vercel), and how to add my next project from `/admin` in under 5 minutes.

## PROMPT END
