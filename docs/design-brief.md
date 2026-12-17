# Design brief: "Precision instrument"

## Direction
- Dark, engineered and quiet, with one signal color.
- It should read like a well-made piece of lab or flight equipment:
  - crisp 1 px grid lines
  - mono-font labels written like system readouts (`SYS.EXPERIENCE // 03 ROLES`, `P95 ▸ 1.14s`)
  - generous negative space
  - subtle grain
- Motion is spent in the order of the priorities: **Experience > Projects > Hero > everything else**. The Background section gets a fade only.

## Palette (dark theme, the default)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#06080D` | Page base (near-black with a navy tint) |
| `--bg-raised` | `#0B0F17` | Cards, drawers |
| `--bg-sunken` | `#04060A` | Code blocks, inputs |
| `--line` | `rgba(148,163,184,.12)` | Grid lines, borders |
| `--line-strong` | `rgba(148,163,184,.24)` | Hover borders, focus outlines on cards |
| `--fg` | `#E6E9EF` | Body text, about 15.9:1 on `--bg` |
| `--fg-muted` | `#8C95A8` | Secondary text, about 6.6:1 (AA) |
| `--fg-dim` | `#5B6475` | Decorative labels only (not body text) |
| **`--accent`** | **`#F5A524`** (amber) | CTAs, active states, metric numerals, the timeline line, the point-cloud glow. About 9.9:1 on `--bg`. |
| `--accent-ink` | `#1A1204` | Text on an accent fill, about 10:1 |
| `--ok` / `--warn` | `#4ADE80` / `#F87171` | Status badges only (🟢 Live / 🚧 In progress) |

**Light theme** (available, not the default):
- `--bg #F6F5F1`, `--fg #0E1117`, `--fg-muted #4A5263`.
- The accent darkens to `#B26B00` (about 4.8:1 on the light background, AA for text).

**Why amber and not cyan:**
- Two of the three reference sites, and most "AI engineer" portfolios, use cyan or violet on navy. Azhar's palette is literally `#050714` + `#57bdda`. Cyan would make the site look like a template, which §7 rules out.
- Amber is the color of instrument panels: avionics, oscilloscope phosphor, warning annunciators. It's warm, reads as "signal", and keeps very high contrast on near-black, so the metrics (the site's strongest selling point) pop.
- It also stays AA-legible in the light theme when darkened.

## Type (via `next/font/google`, `display: swap`, latin subset)
- **Display/UI: Geist** (variable font).
  - Neutral and precise, with tight letter-spacing at large sizes.
  - Hero name `clamp(3rem, 8vw, 7.5rem)`, weight 600, tracking −0.04em.
  - Body 16–17 px, weight 400, line-height 1.6.
- **Mono: IBM Plex Mono** (400/500).
  - Used for tech tags, section labels, metric units and the boot sequence.
  - Engineering heritage, and clearly different from the JetBrains Mono / Space Grotesk combination both references use.
- Type scale tokens: `--fs-display`, `--fs-h1`, `--fs-h2`, `--fs-h3`, `--fs-body`, `--fs-mono` (all `clamp()`, as in the Azhar `:root` token idea).

## 3D: the recommendation

**Option A, an "embedding point cloud", as the hero centerpiece.**

What it is:
- About 1,800 instanced points (desktop), seeded from a few gaussian "clusters", like a 2-D projection of document embeddings.
- A sparse set of `LineSegments` links nearest neighbours inside each cluster, like retrieval edges.
- Amber points over dim slate points, with additive blending for glow and **no post-processing**.

How it moves:
- **Cursor:** damped parallax rotation (±6°) with `maath` `easing.damp`. The points nearest the cursor brighten, like a "query" lighting up its nearest neighbours.
- **Scroll:** while the hero is on screen, the camera dollies back and the point cloud fades, handing off to the Experience timeline.
- **Reduced motion:** a static, rendered frame.

Why A rather than B (the keyboard):
1. **Story.** It shows what I build (retrieval, embeddings, RAG) instead of being a generic dev toy, so it reinforces the AI Engineer positioning in the first 3 seconds.
2. **Weight.** It's a single `InstancedMesh` plus `LineSegments`, with no GLB model and no `@chibi3d/runtime` (about 1.4 MB). The target is under 180 KB gzipped for the lazy three/R3F/drei chunk, which never blocks LCP (the hero text is server-rendered).
3. **Fallback.** The same point data drawn to a 2D `<canvas>` gives a near-identical look on phones and low-power devices. The keyboard has no good 2D equivalent.
4. **Originality.** The keyboard is the Naresh-Khatri portfolio's signature, so a copy would read as a template.

**Skills section:** an animated 2D "constellation" grid of the five resume skill groups, plus the plain-text list. **We do not build the keyboard (B).** We revisit it only if the Lighthouse mobile performance score stays ≥ 95 after Phase 7, which is unlikely to be worth it.

**Gating:**
- 3D runs when: WebGL is available, there's no reduced motion, there's no Save-Data, and the device isn't (≤ 4 logical cores **and** `max-width: 768px`).
- Otherwise it falls back to the 2D canvas, or a static SVG poster under reduced motion.
- An error boundary and a 15 s deadline both fall back to the poster.

## Motion plan (`lib/motion.ts`, defined once)

| Name | Engine | Spec |
|---|---|---|
| `ease.out` / `ease.inOut` | both | `cubic-bezier(.16,1,.3,1)` / `cubic-bezier(.65,0,.35,1)` |
| `dur` | both | `fast .2s` · `base .45s` · `slow .8s` |
| `reveal` | Motion | Opacity 0→1, y 16→0, stagger .06, once, `amount: .3` |
| `maskReveal` | GSAP | Heading lines `yPercent 110→0` inside `overflow:hidden`, stagger .08 |
| `letterIn` | GSAP | Hero name chars: y 40→0 + opacity, stagger .035, after the preloader |
| `tokenStream` | rAF | Headline split into ~3–5 character "tokens", 28–60 ms random cadence, blinking caret, finishes in ≤ 1.6 s |
| `countUp` | rAF + IO | 1.2 s ease-out; numbers keep a fixed width (`tabular-nums`, `min-width`), so there's no layout shift |
| `timelineDraw` | GSAP ScrollTrigger | Path `strokeDashoffset` → 0, `scrub .6`, start `top 70%`, end `bottom 60%`. Role nodes `onEnter` add `.is-lit`. |
| `cardPop` | Motion | Opacity, y 24→0, scale .98→1, spring (stiffness 260, damping 26) |
| `tilt` | rAF (CSS vars) | max 8°, τ .14, plus a spotlight `radial-gradient` at the pointer, `pointer: fine` only |
| `sharedLayout` | Motion `layoutId` | `project-cover-{slug}`, `project-title-{slug}` |
| `cursor` | rAF | Dot lerp .2, ring lerp .12, ring scale 2.2 over `a, button, [data-cursor]` |
| `magnetic` | rAF | Pull .3 of the pointer offset, max 10 px, primary CTAs only |
| `bootSequence` | Motion | 6 lines over ≤ 1.3 s, then a slide-up exit. `sessionStorage` flag, skippable by any key or click. |
| `fadeOnly` | Motion | The Background section: opacity only, .6 s |

**Plumbing:**
- `<MotionProvider>` holds the perf profile, `MotionConfig` and Lenis (the Naresh pattern, on GSAP's ticker).
- `gsap.matchMedia()` gives `(prefers-reduced-motion: no-preference)` and `(min-width: 768px)` branches.
- **Reduced motion:**
  - Lenis is not mounted.
  - The timeline is drawn statically.
  - Count-ups show their final values.
  - No preloader, tilt or cursor.
  - The 3D scene becomes the static poster.
- **Rules:** only `transform` and `opacity` animate. Nothing animates `width`, `height`, `top` or `left`, except the drawer's `height:auto`, which only pushes content below and only after a user action.

## Wireframe (home, in PROMPT.md §6 order)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ RKN ▸   Experience  Projects  Skills  Contact          [Resume ↓]  ☾/☀  │ sticky nav, mono
├──────────────────────────────────────────────────────────────────────────┤
│ SYS.ONLINE // DALLAS, TX                          ·  ·   · ·  ·  ·       │
│                                                     · ·  ◉ ·   ·  ·      │
│ Ram Kishore                                       ·  ·  ◉◉ ·  ·   ·      │  3D point
│ Namala                                              ·  ◉ ·    ·   ·      │  cloud (right
│ AI / ML Engineer — LLM platforms, agentic         ·   ·   ·  ◉ ·         │  60%, behind
│ systems, production RAG▌                            ·   ·  ◉◉  ·         │  on mobile)
│ <one-line value statement>                                               │
│ [ View work ]  [ Download resume ]  [ Contact ]                          │
├──────────────────────────────────────────────────────────────────────────┤
│ 45K+        250K+        38%            >30%          1.8M+     650+     │  impact strip
│ daily req   docs indexed lower P95      lower AI      docs      req/s @  │  (count-up)
│                          latency        spend         classified 99.9%   │
├──────────────────────────────────────────────────────────────────────────┤
│ SYS.EXPERIENCE // 03                                                     │
│  │                                                                       │
│  ◉── Aetna · AI Engineer · Aug 2025 – Present            Hartford, CT    │
│  │   summary (1–2 lines)                                                 │
│  │   ▸ 1.85s→1.14s P95  ▸ >30% spend  ▸ 45,000+ req/day  ▸ 1,200+ evals  │
│  │   [Python][FastAPI][LangGraph][pgvector][Kafka][Bedrock]…             │
│  │   [+ Full details]                                                    │
│  ◉── OpenText · AI Engineer · Jan 2022 – Jun 2024        Hyderabad       │
│  │   …                                                                   │
│  ◉── NIELIT · Associate Software Engineer · May–Dec 2021  India          │
│  ┊   (amber line draws with scroll)                                      │
├──────────────────────────────────────────────────────────────────────────┤
│ SYS.PROJECTS // FEATURED                               View all →        │
│ ┌──────────────────────────────┐ ┌───────────────────┐                   │
│ │ Zero-Trust AI Control Plane  │ │ Agentic RAG       │  bento:           │
│ │ (large)  ⭐ n  348 tests      │ │ Microservice  ⭐ n │  tilt+spotlight   │
│ │                              │ ├───────────────────┤                   │
│ │                              │ │ Desktop Workflow  │                   │
│ └──────────────────────────────┘ │ App  🚧           │                   │
│                                  └───────────────────┘                   │
├──────────────────────────────────────────────────────────────────────────┤
│ SYS.SKILLS // 05 GROUPS   [2D constellation]  +  plain text list         │
├──────────────────────────────────────────────────────────────────────────┤
│ CERTS  [Azure AI Engineer Associate (AI-102)] [AWS MLE – Assoc. · in progress]│
├──────────────────────────────────────────────────────────────────────────┤
│ BACKGROUND (small, quiet)                                                │
│ ┌ M.S. Computer Science ───────┐ ┌ B.Tech CSE · KL University ────────┐  │
│ │ Univ. of Central Missouri    │ │ Peer Mentor: DS & Big Data; Graph… │  │
│ │ GPA 3.8 / 4.0                │ │ 1st place, Hackathon (lead) →      │  │
│ └──────────────────────────────┘ │ 1st place, Project Expo →          │  │
│                                  └────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────┤
│ CONTACT   [name][email][message][send]     email · LinkedIn · GitHub     │
├──────────────────────────────────────────────────────────────────────────┤
│ footer: © Ram Kishore Namala · built with Next.js · no tracking          │
└──────────────────────────────────────────────────────────────────────────┘
```

Mobile: a single column. The point cloud sits behind the hero text at 35% opacity (2D canvas fallback). The timeline line moves to the left edge, and the bento grid stacks.

## Decisions carried from the planning session
- **One resume PDF**, "AI Engineer", merged from the three `.tex` files, with **no phone number**. The hero button is a plain "Download resume" (no ▾ menu).
- **No proof images** (results screenshots, poster, slides). The awards are text.
- **Academic projects:** an SVG diagram plus text. I-MACH's two real captions are quoted as text, with no dataset photos.
- **No headshot** (there's no `profile.jpg`).
