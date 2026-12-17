# Reference notes: what we take from the three reference repos

The repos were cloned (shallow) into `%TEMP%\refs\` on 2026-12-16, outside this project. Nothing from them is installed or built inside `C:\Projects\Portfolio`.

## 0. Licenses and reuse status

| Repo | License | What we may do |
|---|---|---|
| [Naresh-Khatri/3d-portfolio](https://github.com/Naresh-Khatri/3d-portfolio) | MIT, © 2026 Naresh Khatri | **Adapt** code (rewrite, keep the notice in `CREDITS.md`). Exception: `ElasticCursor.tsx` says in its own header that it "is not entirely my own", so its origin is unclear and we take **ideas only**. |
| [5araang/nextjs-cinematic-portfolio](https://github.com/5araang/nextjs-cinematic-portfolio) | MIT, © 2025 Sarang | **Adapt**. `ProfileCard`, `BlurText`, `CircularGallery`, `Dither`, `GradientBlinds` and `GradualBlur` are copies of React Bits components, whose upstream license is MIT + Commons Clause. We take **ideas only** from those and write fresh code. |
| [azharthegeek/ai-engineer-portfolio-website](https://github.com/azharthegeek/ai-engineer-portfolio-website) | **No license file** | **Ideas only.** No code is copied. |

None of their personal content, images, 3D models, fonts or branding is used.

## 1. Libraries in each repo

### Naresh-Khatri/3d-portfolio
Next 16.2.2 · React 19.2.4 · TypeScript · pnpm 11

| Kind | Library | Version |
|---|---|---|
| Animation | `gsap` | ^3.12.5 |
| | `@gsap/react` | ^2.1.1 |
| | `motion` (Framer Motion) | ^12.23.24 |
| Scroll | `lenis` (via `lenis/react`) | ^1.1.6 |
| 3D | `three` | 0.185.1 |
| | `@react-three/fiber` | ^9.8.1 |
| | `@chibi3d/runtime` (MIT, the author's own keyboard engine, ~1.4 MB unpacked) | 0.5.0 |
| UI | shadcn/ui on Radix (`dialog`, `label`, `popover`, `scroll-area`, `slot`, `toast`, `tooltip`) | |
| | `vaul` (drawer) | ^1.1.2 |
| | `class-variance-authority` | ^0.7 |
| | `clsx` | ^2.1 |
| | `tailwind-merge` | ^2.4 |
| | `tailwindcss-animate` | |
| | `lucide-react` | |
| | `react-icons` | |
| | Aceternity-style `floating-dock`, `animated-modal`, `ace-input`/`ace-textarea` (in-repo copies) | |
| Content | `next-mdx-remote` | ^6 |
| | `gray-matter` | |
| | `zod` | ^3.23 |
| | `next-themes` | ^0.4.6 |
| Other | `@splidejs/react-splide` (carousel) | |
| | `canvas-confetti` | |
| | `socket.io-client` (realtime cursors, chat, game) | |
| | `devtools-detector` (easter egg) | |
| | `resend` | ^4 |
| | `@next/third-parties` (Google Analytics) | |
| | `sass` | |
| | Tailwind | **v3**.4 |

### 5araang/nextjs-cinematic-portfolio
Next ^15 (README says 16) · React 19.2.4 · JavaScript

| Kind | Library | Version |
|---|---|---|
| Animation | `gsap` | ^3.15.0 |
| | `framer-motion` **and** `motion` (both, redundant) | ^12.38 |
| Scroll | `lenis` | ^1.3.23 |
| 3D / WebGL | `three` | ^0.184 |
| | `@react-three/fiber` | ^9.6.1 |
| | `@react-three/drei` | ^10.7.7 |
| | `@react-three/postprocessing` | ^3.0.4 |
| | `postprocessing` | ^6.39 |
| | `maath` | ^0.10.8 |
| | `ogl` (React Bits WebGL backgrounds) | ^1.0.11 |
| Data / back end | `@supabase/supabase-js` | ^2.105 |
| | `@supabase/auth-helpers-nextjs` (deprecated) | ^0.15 |
| | `mongoose` (its own analytics) | |
| | `jose` | |
| | `resend` | ^6 |
| | `sharp` | ^0.33 |
| Other | `@vercel/analytics` | ^2 |
| | `react-icons` | |
| | `critters` | |
| | Tailwind | **v4** (`@tailwindcss/postcss`) |

### azharthegeek/ai-engineer-portfolio-website
Plain HTML, CSS and JS, with no `package.json` and **no libraries**.

- Everything is hand-written in `app.js`: 2D canvas, `IntersectionObserver` and `requestAnimationFrame`.
- Fonts: Space Grotesk, JetBrains Mono and Instrument Serif, from Google Fonts.

## 2. How the best effects are built

### Lenis + GSAP (Naresh `components/smooth-scroll.tsx`)
- `<ReactLenis root autoRaf={false}>`.
- Lenis is driven from **GSAP's ticker**: `gsap.ticker.add(t => lenis.raf(t*1000))` with `gsap.ticker.lagSmoothing(0)`.
- `useLenis(() => ScrollTrigger.update())` re-evaluates the triggers on every Lenis frame, so a fast flick can't skip past a trigger.
- With reduced motion it sets `duration: 0, smoothWheel: false`.
- The cinematic repo's `PageShell.jsx` does the same with plain `new Lenis()` + `lenis.on('scroll', ScrollTrigger.update)`, but **never removes its ticker callback**, which leaks on remount.
- **Ours:** the Naresh pattern, plus removing the ticker on cleanup, plus not mounting Lenis at all under reduced motion.

### Performance and motion profile (Naresh `hooks/use-perf-profile.tsx`, `components/motion-preferences.tsx`)
- One hook combines:
  - `prefers-reduced-motion`
  - `(max-width: 768px)`
  - `navigator.connection.saveData`
  - a user override kept in `localStorage` (`useSyncExternalStore`)
- It returns `disable3D`, `disableDecorative`, `particleCount` and `maxDpr`.
- `<MotionConfig reducedMotion="always|never">` passes the setting to every Motion component, and `html[data-motion]` passes it to CSS.
- The author deliberately does **not** use `hardwareConcurrency`, noting that browsers clamp it unpredictably. PROMPT.md §7 requires it, so we use it as a *soft* signal only: `≤ 4 cores` **and** a small screen means the 2D fallback. It is never the only gate.

### 3D lazy-loading (Naresh `components/animated-background.tsx`)
- `dynamic(() => import('./keyboard/keyboard-scene'), { ssr: false })`.
- It probes WebGL first by creating a canvas and calling `getContext('webgl2'||'webgl')`, then immediately calls `loseContext()`.
- A `SceneErrorBoundary`, a 20 s loading deadline and a `scene-health` status store mean a failed scene simply disappears and the static layout stays.
- Under the hood, `use-adaptive-graphics` measures frame times (mean/p95) and steps graphics quality up or down (dpr, shadows, AO, bloom).
- **Ours:** the same pattern for the point cloud, with a simpler 3-level dpr/instance-count ladder.

### Keyboard (Naresh `components/keyboard/*`)
- Built on `@chibi3d/runtime`.
- `ChibiScene` with `transitionNodeTo` presses keys and `setMaterial` adds emissive glow and wear.
- `motion.ts` moves the camera and keyboard per section through ScrollTrigger `onEnter`/`onLeaveBack`.
- The press counts are shared over socket.io.
- **We are not adopting it** (see §5).

### Preloader (Naresh `components/preloader/*`)
- A context gives `isLoading` and `bypassLoading()`.
- A GSAP tween fakes the percentage, and a Motion `AnimatePresence` slide-up (`top: -100dvh`, ease `[0.76,0,0.24,1]`) is the exit.
- The hero renders *plain* text on the server and only switches to the animated wrappers once loading ends, so the SEO and LCP text are present from the start.
- It's skipped on `/resume` and when 3D is disabled.
- **Ours:** the same server-text-first idea, but the content is a 1–1.5 s "boot sequence" built from the Azhar terminal-log idea. It shows once per session (`sessionStorage`), can be skipped with any key or click, and is off under reduced motion.

### Cinematic GSAP (cinematic `Hero.jsx`, `About.jsx`, `Work.jsx`)
- Everything sits inside `gsap.context()` for cleanup.
- **Hero:** label fade, then `.hero-line` with `y:90, stagger:.1, power4.out`, then a per-letter stagger `.hero-letter` (0.06).
- **Section parallax:** `gsap.to(ref, { yPercent, scrollTrigger: { scrub: 1.2 } })`.
- **Work rows:** `gsap.utils.toArray('.work-item')` with `from` per item on enter.
- **No reduced-motion handling anywhere** in this repo.
- **Ours:** the same choreography via `useGSAP()` from `@gsap/react` (auto-cleanup), with `gsap.matchMedia()` branches for reduced motion and desktop/mobile.

### Scroll-scrubbed video (cinematic `VideoScrub.jsx`)
- Two `<video>` elements (forward and reversed copies). Their `currentTime` is driven by scroll velocity with seek-queueing. It's turned off at ≤ 480 px.
- **Skip:** it's heavy (two video files), it hurts LCP and bandwidth, and it doesn't fit the content.

### 3D tilt card (cinematic `ProfileCard.jsx`, from React Bits)
- An RAF loop eases the current position toward a pointer target with a time constant τ (0.14).
- It writes CSS custom properties (`--pointer-x/y`, `--rotate-x/y`) and the CSS does all the transforms and the glare.
- **Ours, written fresh:** the same "CSS variables + one RAF lerp" idea for the project cards, so they are transform-only and cause no React re-renders.

### Cursor (cinematic `Cursor.jsx`, Naresh `ElasticCursor.tsx`)
- **Cinematic:** runs only when `(pointer: fine)`. It lerps 0.11 toward the mouse, scales ×2.6 over `a, button`, and a `MutationObserver` attaches listeners to new links.
- **Naresh:** the elastic version adds velocity squash and "magnetic" target pull (`TARGET_PULL 0.35`, capped at 12 px).
- **Ours, written fresh:**
  - A small dot and ring that grows over `[data-cursor]` and interactive elements, using event delegation (one `pointerover` listener, no MutationObserver).
  - A separate `useMagnetic()` hook for the primary CTAs, capped at 10 px.
  - The OS cursor stays visible. The cinematic repo's `* { cursor: none !important }` hurts accessibility, so we don't copy it.

### Count-ups, scramble text, typed text (Azhar `app.js`)
- `IntersectionObserver` triggers an RAF count-up with an easing function.
- `scrambleTo()` cycles random glyphs (`!<>-_\/[]{}`) until each character resolves.
- A typed-roles loop.
- A "terminal" panel streams fake log lines (`OK`/`INF`/`REQ`).
- **Ours, written fresh, ideas only:**
  - Count-ups for the impact strip and the Experience metrics.
  - A "streaming tokens" headline: the words come in token-sized chunks with a blinking caret.
  - Boot-sequence lines in the preloader.
  - **No fake metrics.** Every log line is generic (`loading models… ok`). No invented numbers.

### 2D canvas backgrounds (Azhar hero canvases, Naresh `Particles.tsx`)
- **Azhar:** a constellation with meteors, plus a mini layered neural net (3-5-6-5-3) with pulsing activations and mouse influence.
- Both pause when off-screen and cap DPR at 2.
- **Naresh:** mouse-magnetic particles with a `quantity` and `maxDpr` set by the perf profile.
- **Ours:** a lightweight 2D canvas version of the point cloud, used as the **mobile / low-power hero fallback**.

### Grain, scroll progress, theming
- **Grain:** cinematic `.grain-overlay` is a fixed pseudo-element with a noise texture at low opacity.
- **Scroll progress:** Naresh `ui/scroll-progress.tsx` and the Azhar `.scroll-progress` bar, both `transform: scaleX`.
- **Theming:** cinematic uses Tailwind v4 `@theme` with CSS variables; Azhar uses `:root` tokens for color, type scale and easing.
- **Ours:** Tailwind v4 `@theme` tokens, with the type scale and easing curves as variables (see `docs/design-brief.md`).

### SEO (Naresh `app/llms.txt/route.ts`, `robots.ts`, `sitemap.ts`; cinematic `sitemap.js`, `layout.js`)
- **Person JSON-LD** in the layout, with `sameAs` links.
- **Cinematic sitemap:** queries Supabase in a `try/catch`, so a database outage simply leaves out the project URLs. That fits our never-down rule, except that ours will read from the snapshot fallback instead.
- **`llms.txt`:** a route handler (Naresh) or a static file (cinematic).
- **Ours:**
  - A `llms.txt` route built from `content/*` and published projects.
  - `Person` + `CreativeWork` JSON-LD.
  - Per-page OG images with `next/og`.

## 3. Decision table

| Library / technique | Repo | What it does there | Where it goes on our site | Decision |
|---|---|---|---|---|
| `lenis` ^1.3 (`lenis/react`) | N, C | Smooth scroll | Whole site | **Adopt.** Required by §5. Naresh-style GSAP-ticker sync. |
| `gsap` ^3.13+ + ScrollTrigger | N, C | Scroll choreography | Experience timeline, section reveals, hero intro | **Adopt.** Required by §5. GSAP and all its plugins are now free, including for commercial use. |
| `@gsap/react` ^2.1 (`useGSAP`) | N | Scoped GSAP with automatic cleanup | Every GSAP component | **Adopt.** Prevents the cinematic-style leaks. |
| `motion` ^12 (`motion/react`) | N, C | Component and layout animation | Cards, drawers, `layoutId` card→case-study transition, preloader exit | **Adopt.** Required by §5. Only `motion`, never also `framer-motion`. |
| `MotionConfig reducedMotion` + perf hook | N | One global motion switch | Root providers | **Adapt.** Adds `hardwareConcurrency` as a soft signal. |
| `three` + `@react-three/fiber` ^9 | N, C | WebGL | Hero point cloud | **Adopt.** Required by §5. |
| `@react-three/drei` ^10 | C | R3F helpers | `<Instances>`, `<AdaptiveDpr>`, `<PerformanceMonitor>` for the hero | **Adopt.** Required by §5. Tree-shaken imports only. |
| `maath` ^0.10 | C | `random.inSphere`, `easing.damp` | Point generation and damped cursor response | **Adopt** (tiny, pmndrs). *Needs your OK.* |
| `@react-three/postprocessing` / `postprocessing` | C | Bloom and other post effects | — | **Skip.** Large bundle and GPU cost, and it endangers the mobile Lighthouse ≥ 90 target. A fake glow uses additive blending instead. |
| `@chibi3d/runtime` keyboard | N | 3D skills keyboard | — | **Skip.** ~1.4 MB unpacked, built around the author's own scene format, and option A was chosen for the hero (see the design brief). |
| WebGL probe + error boundary + deadline | N | Fail-safe 3D | Hero scene wrapper | **Adapt.** |
| Adaptive graphics ladder | N | Steps quality by frame time | Hero scene (3 levels: dpr and instance count) | **Adapt**, simplified. |
| Preloader context + server-text-first hero | N | Splash without hurting SEO or LCP | Boot-sequence preloader | **Adapt.** |
| Terminal log stream | A | Fake infra log | Boot-sequence lines | **Ideas only.** Generic lines, no numbers. |
| Letter stagger + line mask reveal | C | Hero intro | Hero name; section headings (mask reveal) | **Adapt** via `useGSAP`. |
| Scramble / typed text | A | Text effects | Hero "streaming tokens" headline | **Ideas only.** Written fresh. |
| IO count-up | A | Metric counters | Impact strip, Experience metrics | **Ideas only.** Written fresh in `lib/motion.ts`. |
| Tilt engine (CSS variables + RAF lerp) | C (React Bits) | Tilting profile card | Project cards: tilt + spotlight | **Ideas only.** Written fresh. |
| Cursor glow / spotlight | A | Radial gradient following the cursor | Project card spotlight | **Ideas only.** |
| Custom cursor | C, N | Dot that follows the pointer; elastic/magnetic | Desktop cursor + `useMagnetic` on CTAs | **Adapt** (cinematic); **ideas only** (Naresh elastic). OS cursor kept. |
| Grain overlay | C | Film grain | Global, at low opacity | **Adapt** (CSS only). |
| Scroll progress bar | N, A | Reading progress | Top of the page | **Adapt.** |
| Particles / 2D neural canvas | N, A | Decorative background | Mobile / low-power hero fallback | **Adapt** (Naresh) / **ideas only** (Azhar). |
| Scroll-scrubbed video | C | Cinematic background | — | **Skip.** Heavy and bad for LCP. |
| Floating dock, animated modal (Aceternity) | N | Navigation and modals | — | **Skip.** shadcn `Dialog`/`Sheet` are enough. |
| `vaul` drawer | N | Bottom sheet | — | **Skip.** The "Full details" drawers are inline accordions (Motion `height:auto`). |
| `next-mdx-remote` | N | MDX blog | — | **Skip.** We pick `react-markdown` + `remark-gfm` + `rehype-slug` for `body_md`. Plain Markdown is safer for admin-authored content (no arbitrary JSX). |
| `react-icons` | N, C | Brand icons | — | **Skip.** We use `lucide-react` (comes with shadcn) plus 3 inline brand SVGs. |
| Tailwind v4 `@theme` tokens | C | Theming | Design tokens | **Adopt.** Required by §5. |
| `sitemap` with DB try/catch | C | Resilient sitemap | `app/sitemap.ts` (from the snapshot fallback) | **Adapt.** |
| `llms.txt` route | N, C | Text summary for AI agents | `app/llms.txt/route.ts` | **Adapt.** |
| Person JSON-LD | N, C | SEO | Root layout | **Adapt.** Truthful fields only. |
| `@vercel/analytics` | C | Analytics | Optional | **Adopt (optional).** Allowed by §5. |
| `sharp` | C | Image processing | `/admin` upload: convert to WebP and resize | **Adopt.** *Not in §5, needs your OK.* (Next already installs it for image optimization.) |
| `@supabase/auth-helpers-nextjs` | C | Supabase auth | — | **Skip.** Deprecated; §5 specifies `@supabase/ssr`. |
| `mongoose`, `jose`, `socket.io-client`, `devtools-detector`, `canvas-confetti`, `@splidejs`, `sass`, `ogl` | N, C | Analytics DB, custom JWT, realtime, easter eggs, carousel | — | **Skip.** Not needed. |

N = Naresh-Khatri · C = cinematic · A = Azhar

## 4. The top 10 effects, by section

1. **Experience: scroll-drawn career line.** An SVG path with `stroke-dashoffset` scrubbed by ScrollTrigger (scrub ≈ 0.6) and driven by Lenis on GSAP's ticker. Each role node lights up as the line reaches it.
2. **Experience: role cards and metric count-ups.**
   - Each card pops in with Motion (opacity + y + slight scale).
   - Its 3–4 metrics count up when the card enters, using the Azhar-style IntersectionObserver idea, written fresh.
   - The units stay static, so there's no layout shift.
3. **Experience: "Full details" drawers.** Motion `AnimatePresence` height animation with `aria-expanded`. Keyboard-operable.
4. **Projects: tilt + spotlight cards.** One RAF lerp writes CSS variables for `rotateX/Y` and a radial-gradient spotlight that follows the pointer. Off on touch and under reduced motion.
5. **Projects: card → case-study `layoutId` transition.** The cover and title morph into the case-study header (Motion shared layout).
6. **Hero: 3D embedding point cloud** (R3F).
   - Instanced points and line segments, damped cursor parallax, and a scroll-linked camera dolly.
   - Lazy, behind the Naresh-style WebGL probe and error boundary.
   - 2D canvas fallback on mobile and low-power devices.
7. **Hero: name letter-stagger + "streaming tokens" headline.** The cinematic letter stagger, plus the headline arriving token by token with a caret.
8. **Impact strip: count-up stats** on enter, using the same `useCountUp` as #2.
9. **Section headings: mask reveal.** Line-by-line `yPercent` reveal inside `overflow:hidden`, from the cinematic `.hero-line` idea.
10. **Global:**
    - Boot-sequence preloader (first visit per session, skippable).
    - Desktop dot/ring cursor + magnetic CTAs.
    - Grain overlay.
    - Scroll progress bar.
    - Background section: a fade only.

## 5. What to avoid

- **Telemetry / "phone home" (Naresh): must never reach our site.**
  - `src/components/analytics.tsx` sends `navigator.sendBeacon('https://nareshkhatri.dev/api/collect', {host})` once per browser from any non-author hostname.
  - `src/app/api/collect/route.ts` receives it and forwards it to Umami.
  - `src/lib/umami.ts` defaults `UMAMI_SRC` to `https://umami.nareshkhatri.dev/script.js`.
  - The layout also injects Google Analytics (`@next/third-parties`) when `NEXT_PUBLIC_GA_ID` is set.
  - We copy **none** of these files.
  - **Phase 11 adds a CI grep** that fails the build on `nareshkhatri`, `sendBeacon`, `umami`, `googletagmanager` or `sarang-space`.
- **The cinematic repo's built-in tracking:** `TrackVisit.jsx`, `trackClick.js`, `/api/analytics/*` and the Mongo models log the page, referrer and search terms. Not used. The only analytics allowed is the optional Vercel Analytics.
- **Heavy bundles:** `@chibi3d/runtime`, `postprocessing`, video scrubbing, `ogl` WebGL backgrounds, Mermaid on the home page (Mermaid loads only on case-study pages that contain a ```mermaid block, via dynamic import).
- **Features we don't need:**
  - realtime multiplayer cursors and chat (socket.io)
  - the zombie/arena game
  - devtools easter eggs
  - a newsletter popup
  - a "coming soon" password gate
  - the cinematic admin dashboard (analytics, reviews, links, settings)
  - a blog engine
  - the Naresh nyan-cat, meme 404 and radial right-click menu
- **Accessibility traps:**
  - a global `cursor: none !important`
  - animations that don't respect reduced motion (the whole cinematic repo)
  - tooltips that hide content ("there's something waiting in devtools")
- **Lighthouse traps:**
  - Infinite GSAP tweens on hidden elements: pause them when off-screen.
  - A 2.5 s minimum fake preloader (Naresh `LOADING_TIME = 2.5`). Ours is 1–1.5 s, first visit only.
  - Hiding server-rendered text until JS runs. Hero text must be present in the HTML.
