# Aercrist site: sensing-first redesign (handoff plan for Opus 5.5)

This plan is self-contained: the implementer has no access to the conversation that produced it.
The owner's reference image is beside it as `docs/plans/sensing-aesthetic-reference.webp`.
Written and approved on 1 December 2026.

**Kick-off prompt for the implementer:** "Read `docs/plans/sensing-site-redesign.md` in
`benblaine/aercrist` and carry out the next unfinished pull request in it. Work on a new branch,
open the pull request, give me the Vercel preview link, and stop for my review. Do not merge."

## Context

Aercrist (aercrist.com; repo `benblaine/aercrist`, deployed by Vercel from `master`; Next.js 16 app
router, React 19, TypeScript strict, Tailwind 4) has repositioned. The home page now sells
**always-on sensing chips**. The previous home page (custom AI cores, "Model on Chip") moved to
`/model-on-chip`, with its studies under `/model-on-chip/studies/*` (commit `9e2d9f0`, 1 Dec 2026).
The owner, Ben Blaine, wants three things fixed:

1. **Home (`/`) is a plain first draft**: text bands, no visuals, 13 industries as a bare list. He
   wants the three.js/CRT aesthetic of the Ternary Bonsai presentation brought in, and 3D,
   rotatable mock-ups of each industry use case.
2. **`/model-on-chip` ends with the old home page's index** (Studies, Pages, Research, Files,
   Contact). That is navigation, not content. It should move into the top navigation as dropdowns,
   and the page should hold only its own content.
3. **The site is confusing to browse**: four different headers, study posts with no menu at all, an
   About page that still describes the old positioning, stale `/blog` paths in scripts and docs.

### Decisions the owner has already made (do not reopen)

| Topic | Decision |
|---|---|
| Colour | CRT look in the brand's night green and teal. The reference gallery's orange and magenta (and cyan) appear **only when a scene detects something**: quiet until it matters. Type stays IBM Plex; the layout grid stays. |
| Numbers | None invented. The page stays qualitative: no power, battery-life or range figures. |
| About page | Redraft its opening to lead with sensing; the owner approves the words before they go live. |
| Shipping | One pull request at a time, each with its Vercel preview. **Nothing merges to `master` until the owner says so.** |
| Dead code | Keep `src/components/FullHome.tsx` and `InterestSection.tsx` (unused today; the form may return). |

### Reference material

- **Visual reference 1**: the live presentation at
  `/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation` (press → to step). Source:
  `public/presentations/ternary-bonsai-27b/index.html` (three r128 from a CDN, plain JS, 1232 lines).
- **Visual reference 2**: `docs/plans/sensing-aesthetic-reference.webp`, the owner's gallery of CRT
  photographs (hazard symbols, HUD panels, dithered figures, green circuit boards, glitch titles).
- **Rules**: `DESIGN.md` ("locked… Change it on purpose; the file is the rule") and
  `src/app/tokens.css`.
- **Voice**: plain, confident, first person plural; sentence case everywhere; no emoji, exclamation
  marks or hype words; claims carry their conditions. Avoid runs of short flat sentences
  (`docs/studies/writing-brief.md` explains why).

## Ground rules

- Branch from fresh `origin/master` for each pull request. After pushing, wait for the Vercel status
  on the head commit, repeat the browser checks on the preview, then hand the owner the link and a
  short list of what to look at. Do not merge.
- Keep the owner's existing home-page sentences verbatim. List every **new** sentence (scenario
  copy, labels, menu short titles, the About redraft) in the pull request description.
- Anything drawn that is not a real product carries a caption in the house style, e.g.
  "Illustrative scene. Not a deployed system." (compare the captions in
  `src/components/home/Story.tsx`).
- Motion follows `DESIGN.md`: every loop pauses off screen and when the tab is hidden, and is a
  still under `prefers-reduced-motion`. No scroll reveals. One accent button per screen.
- No analytics. No new JS under `public/` (it is linted).
- Known quirks, not caused by this work: `npx next build` sometimes exits once with a Next.js
  security-advisory notice and succeeds on rerun (rerun only if the log shows the notice and no
  compile or type error; tell the owner; do not upgrade Next unasked). The two "note" study pages
  log React hydration warning #418.
- **First step of all:** on `master`, capture a baseline: console output and screenshots of all ten
  React routes. Any new console message later is a regression.

---

## PR 1: one frame, dropdown navigation, Model on Chip clean-up

### 1.1 Page frame and landmarks

Today the header and footer sit inside `<main>` on four pages, two pages build their own
`header.home-head`, and the four study pages have neither.

- New `src/components/PageFrame.tsx` (server): `<SiteHeader tone />`, then `<main id="main">`, then
  `<SiteFooter />`. Every React page uses it and chooses `tone="night" | "paper"`.
- `src/app/layout.tsx`: remove `<main>` (line 53); render the skip link (`.skip` is already styled,
  `globals.css` 38–49); add `data-scroll-behavior="smooth"` to `<html>` (the site sets smooth
  scrolling in `silicon-fx.css` 44–46, and without it Next 16 animates every navigation to the top;
  confirm in the browser).
- Do not put the header in the root layout: tone is per page, and route groups would split
  `/model-on-chip/studies` (two paper notes, two night post heroes).
- The header becomes its own band above each hero, with a fixed height token `--mast-h` (the home
  hero canvas will later run under it). On night pages it shares the hero's flat `--color-night`.
  On paper pages it spans `.container`; trim the top padding of `.home` and `.note`
  (`studies/note.css:6`).
- Add `src/app/not-found.tsx` (none exists) using the frame.
- Print: hide header and footer on note pages (next to the print block at `studies/note.css:477`).

### 1.2 Navigation with dropdowns

- New `src/lib/site-map.ts`: plain data for the menu groups, repositories and files, importing
  `POSTS` from `src/app/model-on-chip/studies/posts.ts`. It feeds the header, the footer, the
  studies index and the Model on Chip study cards.
  - **Sensing**: Overview `/` · How it works `/#how-it-works` · Industries `/#industries`.
    (Sector links are added in PR 5, when their targets exist.)
  - **Model on Chip**: Overview `/model-on-chip` · the studies from `POSTS` by a new `short` title
    (e.g. "Ternary Bonsai 2.5 27B", "Inkling 2 Small", "DeepSeek-V4.1-Flash", "Four TPUs in one
    year") + "All studies" · Market map `/model-on-chip/market` · Bonsai presentation · Open
    repositories (external): `github.com/Aercrist/bonsai27-core-study`, `…/inkling2-core-study`,
    `…/dsv41-accel-study`.
  - **Company**: About `/about` · Press and media kit `/press`.
  - **Contact**: a secondary (outlined) button at the right → `/contact`; hidden on `/contact`.
    It must not be the accent button: the home hero already has the one accent action.
- `src/components/SiteHeader.tsx` stays a server component: `<header>`, logo by tone (mint or black
  lockup in `public/press/logos/`), the nav, the Contact button.
- `src/components/SiteNav.tsx` becomes a client component implementing the WAI-ARIA *disclosure
  navigation* pattern: a `<button aria-expanded aria-controls>` per group opening a panel of plain
  links. Click only (no hover-open, no `role="menu"`). One `open: string | null` state. All links
  are in the server HTML; closed panels carry `hidden`.
  - Close on: a click on any link (delegated handler on the panel), Esc (focus returns to the
    button), `pointerdown` outside, `focusout` leaving the nav. **Do not** close in a
    `useEffect` on the pathname: hash links do not change it, and
    `react-hooks/set-state-in-effect` is a lint error in this repo.
  - `aria-current="page"` on the exact-match link via `usePathname()`; the group button gets a
    visual `data-current` by path prefix. Drop the `current` prop and the `NavLabel` type.
  - Hash links stay plain `<a href="/#industries">`, as now. Add `id="how-it-works"` to the home
    "Sense, understand, act" section; keep `id="industries"` stable.
  - External links open in a new tab with the existing `sr-only` "(opens in a new tab)" text.
- Small screens: one DOM, switched in CSS at 60rem (the site's main breakpoint). A "Menu" button
  discloses the whole list with the groups expanded under plain labels. No focus trap or scroll
  lock; it is a disclosure, not a dialog.
- Styling in `src/app/globals.css`: replace `.site-head` (191–214) and `.home-jump` (1073–1100);
  build panels from `--color-surface`, `--color-rule`, `--color-ink`, `--color-focus` so
  `.band-night` (12–24) remaps them; `z-index: var(--z-dropdown)`. Not sticky. Check the row fits
  between 60 and 75rem. Remove `.home-head*` once unused.

### 1.3 Footer

`src/components/SiteFooter.tsx` renders from `site-map.ts`: columns mirroring the menus, plus Files
(media kit `/press/aercrist-media-kit.zip`, brand reference
`/press/aercrist-brand-quick-reference.pdf`, sitemap `/sitemap.xml`), `partners@aercrist.com`, the
X link and the legal line. It lists every link, so it is also the no-script fallback. Delete the
`footer.home-foot` blocks.

### 1.4 `/model-on-chip` holds only its content

In `src/app/model-on-chip/page.tsx`:

- Delete `SECTIONS` (45), `SOCIAL` (110), `Arrow`, `RowBody`, `RowLink` (121–161), the mapped index
  sections, the `#contact` section (198) and `home-foot` (221). Where each item now lives: Studies →
  menu and the row below; Pages → menus; Research repositories → menu and studies index; Files →
  footer and `/press`; Contact → the story's existing "Tell us what you run" action and `/contact`.
- Keep `StoryIntro`, `InferenceField`, `StoryBody` (`src/components/home/Story.tsx`) unchanged.
- Use `PageFrame tone="paper"`.
- Add an "On this page" strip under the intro, styled like `.note__jump`: Designing past the GPU ·
  Three architectures · How to work with us · Open studies. `Story.tsx` already has
  `id="architectures"` (129) and `id="work-with-us"` (184); add an id to the first `h2` (79).
- After the story, one compact "Open studies" row of four cards from `POSTS`, then "All studies".

### 1.5 Studies index and market map

- `src/app/model-on-chip/studies/page.tsx`: use the frame; add an "Open repositories" section with
  the three GitHub rows (the existing `.home-row` list style suits this index).
- All four study pages: wrap in the frame (paper for the two `article.note` pages; night for the
  two `article.post` pages, above `header.post-hero`). The posts have a fixed `.post-progress`
  rail (`studies/post.css:13`); check it still sits right.
- `public/market/index.html`: add a "Model on Chip" link in the pill nav after the brand link
  (line 347). The fixed navbar's height must not change (`.ctrl` is sticky at `top:88px`, line 145).

### PR 1 checks

At 390, 768, 1024 and 1440 px wide: one banner, one main, one contentinfo on every page; the skip
link is the first tab stop; each menu opens, swaps, and closes on Esc, outside click and tab-out;
clicking "Industries" on `/` closes the menu and lands on `#industries`; no horizontal overflow;
every internal link returns 200 and `/blog`, `/market` still return 308; a print-media screenshot
of a note page shows no header or footer; `/model-on-chip` ends with the studies row and footer.
Screenshot every menu open, on night and on paper.

---

## PR 2: hygiene after the move

- `scripts/check_note.py` lines 122 and 164 (docstring 4, 8): `blog` → `model-on-chip/studies`
  (line 122 raises `FileNotFoundError` today). `scripts/export_bonsai_note.py:42`,
  `scripts/export_inkling_note.py:33`, `scripts/layout_figure.py:19` and their doc lines likewise.
- `README.md` "Blog" section (15–19), `docs/presentation-music.md:3`,
  `docs/studies/writing-brief.md:79`, the comment at `studies/posts.ts:1`. Leave
  `docs/studies/bonsai27-plan.md` alone (historical).
- Share cards: `AERCRIST.COM/BLOG` in the four `opengraph-image.tsx` files → `AERCRIST.COM`.
- `DESIGN.md`: lines 7 and 31–35 say "first page" and "home page" for things now on
  `/model-on-chip`; correct the wording only.
- Check: both `python3 scripts/check_note.py ternary-bonsai-27b-silicon` and
  `… inkling-2-small-inner-loop-silicon` print "NUMBER TRACE: every number on the page…".

## PR 3: About page words (copy only)

`src/app/about/page.tsx` lines 58–61 read "We are neuromorphic hardware engineers and company
builders. We design AI cores around a company's own model, and take them from study to silicon."
Draft a sensing-first replacement of the same length that keeps Model on Chip as the second offer;
check "The team" and "How we work" for the same mismatch; put old and new text side by side in the
description. The page's JSON-LD already says "Always-on sensing chips and systems, and custom chips
for AI models."

---

## PR 4: WebGL engine, CRT pass, home hero, fallbacks

**Start with a time-boxed spike** (not merged): port the bloom and CRT passes and one primitive
from the presentation to current three inside this Next app, on a scratch route. Confirm colours,
chunking and strict-mode behaviour before building on it.

### 4.1 Engine (`src/components/sensing/gl/`)

- Add `three@0.187.0` and `@types/three@0.187.0`, exact pins. No react-three-fiber.
- Import `three` **only** in `gl/engine.ts` and the modules it loads, reached by `await import()`
  from an effect, with the strict-mode double-mount guard used in
  `src/components/home/InferenceField.tsx` (35–51) and `ChipPlate.tsx` (53–63). Components and data
  files use `import type` only. Never `dynamic(..., { ssr: false })`. Expect one lazy chunk of
  roughly 150–200 kB gzip (measure it); it must not appear on other routes.
- Each engine creates and removes its own `<canvas>` (a canvas whose context was lost returns the
  same dead context under strict mode). On `webglcontextlost`: stop, show the poster, rebuild on
  restore. Do not copy `antialias: true` or `powerPreference: "high-performance"` from the deck
  (line 977).
- Resize with `ResizeObserver` batched in rAF; pause off screen and on `visibilitychange`; under
  reduced motion **do not fetch three at all** and show the poster (pattern:
  `src/components/home/chip-plates/engine.ts`, `inference-field/engine.ts`).
- Pixel budget: reuse the deck's formula (`index.html:1170`) with a smaller budget; pick a quality
  tier once at start (coarse pointer: no bloom, lower budget). The backing store must match device
  pixels exactly, or the scanlines moiré.
- Colour: the deck is display-referred. Disable three's colour management in the engine (or
  convert once in the CRT pass) so ported shaders do not render dark. Resolve the oklch tokens with
  the paint-a-pixel probe in `chip-plates/engine.ts` (35–56).
- `gl/crt.ts`: port `blurMat` (deck line 1004), `crtMat` (1006–1021), `runQuad` (1022) and the
  frame order (1191–1206), with these changes:
  - chromatic aberration and the RGB mask are driven by an **alert uniform**, so quiet frames stay
    green and teal (owner decision on colour);
  - vignette and tube edge fade to `--color-night`, not black;
  - no barrel distortion, power squeeze or glitch (HTML labels must line up with the picture);
  - lower overall intensity than the deck.
- `gl/kit.ts`: every geometry, material and texture is registered in a scene scope that the engine
  disposes on switch (assert with `renderer.info.memory`). Port `holo()` (275–288), `points()`
  (293–296), `segs()`/`lineMat` (291–292), `makeDie()` (311), `makeRing()` (342), `circuitTex()`
  (305) with proper types (the deck hangs ad-hoc properties on three objects, e.g. line 300).
  Primitives to build once: `node` (the sensor chip), `pulse` (rings), `terrain` (dithered point
  grid), `tube` (pipe, rail, conveyor), `plume` (leak, smoke, dust), `blocks` (instanced boxes),
  `wire` (outlines), `wave` (sound, vision, heat, radio glyphs), `marker` (event reticle and label
  anchor), `link` (alert uplink). Animate particles in the vertex shader from time and a
  per-vertex seed; no per-frame buffer uploads.
- Tokens in `src/app/tokens.css`: `--color-signal-amber` (event) and `--color-signal-magenta`
  (alert). The brand teal and the gallery cyan are nearly the same hue, so use cyan sparingly and
  ask the owner to confirm the alert colours on the preview.
- `DESIGN.md` gains a "Signal treatment" section **in this PR** (the file is the rule): where the
  CRT look is allowed, the alert colours and their meaning, the scene contract, the fallbacks.

### 4.2 Home hero (`src/components/sensing/SensingHero.tsx`, `src/app/page.tsx`)

- Text stays server-rendered; the `h1` remains the LCP element. The canvas sits behind and beside
  it, running under the header (`--mast-h`).
- Picture: the sensor chip on a dithered point terrain with faint sound, vision, heat and radio
  signals; every so often an event and an alert; moving the pointer makes a disturbance the node
  notices.
- The hero keeps one accent button; the secondary "Model on Chip →" button leaves the hero (the
  menu and a later section carry it).
- Poster: `public/images/sensing/hero.webp` under the canvas, shown until WebGL runs and instead
  of it without WebGL or under reduced motion. Next 16 deprecates `priority`; use `preload` or
  `fetchPriority="high"` if the poster needs it. Home `metadata` gets an `og:image` from this
  still and a `summary_large_image` card (today it has none, `page.tsx` 22–26).
- Posters are reproducible: scene `update` is a pure function of time with seeded randomness; a
  `?poster=<slug>` mode freezes a scene at its alert beat; a script screenshots it in headless
  Chromium. Add `playwright-core` (exact pin) as a devDependency, or document that the script needs
  a global Playwright (Claude Code cloud sessions have one, with Chrome at
  `/usr/bin/google-chrome`). Never assert byte equality on posters.
- Phone layout and all fallbacks ship in this PR, not later.

### PR 4 checks

The three chunk (grep `.next/static/chunks` for `WebGLRenderer`) is absent from `/about` and from
the initial script tags on `/`; reduced motion requests no three chunk; a stubbed `getContext`
leaves the poster in place with no errors; `WEBGL_lose_context` recovers; `npm run dev` shows no
"too many WebGL contexts" warning; layout shift is zero; quiet frames show no orange or magenta.

---

## PR 5: use-case viewer and the first five scenes

### 5.1 Scene contract (`src/components/sensing/scenes/types.ts`)

Every scene tells one three-beat story on a loop of about 10–12 s: **quiet** (green and teal only)
→ **event** (amber) → **alert** (magenta; an HTML tag such as "Leak located. Crew alerted.") →
**settle** (so the loop does not pop).

```ts
type Phase = "quiet" | "event" | "alert" | "settle";
type Beat = { time: number; phase: Phase; p: number; event: number; alert: number; dt: number };
type Anchor = { id: string; at: Vector3 | Object3D; show: Phase[] | "always" };
type SceneDef = {
  slug: UseCaseSlug;
  alert: "amber" | "magenta";
  durations?: Partial<Record<Phase, number>>;
  camera?: { yaw: number; pitch: number; distance: number };
  build(kit: Kit): { root: Group; anchors: Anchor[]; update(beat: Beat): void };
};
```

The engine owns the timeline (`createTimeline(durations)` maps seconds to a `Beat`) and writes
`beat.alert` into a shared `uAlert` uniform that every alert-coloured material reads, so no scene
can show alert colour while quiet. Scenes have no `dispose`; the kit scope owns it. Target about
100 lines per scene. Ship all scenes in one chunk (they are small; per-scene loading adds races).

### 5.2 Viewer (`UseCaseViewer.tsx`, `use-cases.ts`)

- `use-cases.ts` holds the data and **all new copy** in one reviewable file: the 13 industries
  (names verbatim), sector, senses, two sentences, alert tag, poster path.
- Server-rendered first: the Industries section (`id="industries"`, night band) renders every
  sector and industry as headings with their sentences and poster. The viewer enhances it: sector
  tabs and an industry list beside one large canvas; under it the modality chips, a three-state
  status ("Listening", "Event", "Alert sent") in step with the loop (not a live region), the
  caption, and visible buttons: Pause, Rotate left, Rotate right, Reset view. The canvas is
  `aria-hidden` with an `sr-only` description, so rotation is by pointer drag and those buttons,
  not arrow keys. A pause control is required for an endless loop.
- Drag rotates (yaw and pitch clamped, no zoom, `touch-action: pan-y` so vertical swipes scroll
  the page). Labels are HTML overlays positioned by projecting anchors (deck `Sc.proj()`, 437).
- `#sector-<slug>` and `#industry-<slug>` hashes preselect. Add the five sector links to the
  Sensing menu in `site-map.ts` now that the targets exist.
- Two engine instances exist on the page (hero and viewer); only the one on screen animates.
- First five scenes: water utilities, oil and gas, railway, manufacturing, wildfire. The other
  eight show their text entry without a scene until PR 6.

### PR 5 checks

Cycling all scenes twice returns `renderer.info.memory` to baseline; switching never flashes an
empty canvas; drag rotates and a vertical swipe still scrolls on touch; hash preselection works;
with scripting off the 13 industries and their text are all present; screenshots of the viewer in
quiet and alert at 1440, 768 and 390 px.

## PR 6: remaining eight scenes, signal strip, finish

- The other eight scenes (ports, airport, mining, construction, agriculture, smart buildings,
  in-store security, medical).
- "Sense, understand, act" strip in the `#how-it-works` section: one continuous signal across the
  three existing steps (raw signal → the chip picking out the event → the alert reaching a phone, a
  dashboard, a valve). Inline SVG or a 2D canvas, not a third WebGL context.
- A short "Also from Aercrist: Model on Chip" section on the home page (two lines and a link).
- `DESIGN.md` "Shape of the first page" updated to the final composition.

Final home order: hero → What it does → Sense, understand, act → Industries → How it fits → Also
from Aercrist → close line and button → footer.

## The 13 use cases

Industry names are the owner's, verbatim. The scenarios are proposals for his review, written
without numbers. Sectors: **U** utilities and energy, **T** transport and logistics, **I** industry
and sites, **L** land and environment, **B** buildings, retail and care.

| # | Industry (verbatim) | Sector | Senses | Scene: quiet → event → alert |
|---|---|---|---|---|
| 1 | Water utilities and pipe monitoring | U | Sound | Buried pipe cutaway, node clamped on → a leak hisses → leak located, crew alerted |
| 2 | Oil, gas and petrochemical leak detection | U | Heat, sound | Pipe rack in a heat view → a gas plume at a flange → valve shut |
| 3 | Railway track monitoring | T | Vibration | Track with a node on the rail → a train passes, one signature is wrong → cracked rail flagged |
| 4 | Ports and shipping container monitoring | T | Vibration, heat, radio | Container stack → a door opens or a reefer warms → container flagged |
| 5 | Airport security | T | Vibration, radio | Perimeter fence and apron → a fence disturbance or a drone's radio signal → control room alerted |
| 6 | Manufacturing machinery health | I | Vibration, sound | Motor and gearbox → bearing vibration drifts → machine stopped for service |
| 7 | Mining | I | Vibration, sound | Tunnel with roof bolts → rock movement or gas → evacuation alert |
| 8 | Construction | I | Vibration, vision | Crane and excavation → tilt, strain or an exclusion zone entered → site alert |
| 9 | Agriculture | L | Heat, sound | Crop rows → soil dries in one block → irrigation valve opens |
| 10 | Environmental and wildfire monitoring | L | Heat, vision | Forested ridge → smoke and a heat spot → fire located, bearing sent |
| 11 | Smart buildings and facilities management | B | Sound, heat | Floor cutaway → a failing fan or a leak under a sink → facilities alerted |
| 12 | In-store security | B | Sound, vision | Aisle and shelves → a shelf disturbed or glass breaking → staff phone alerted |
| 13 | Medical | B | Sound, vibration | Bedside → a fall or a change in breathing → nurse called |

Scenes 5, 12 and 13 imply detecting people: keep them abstract (no recognisable person, no
identification), and keep the copy to monitoring and alerting, with no diagnostic or
security-performance claims. Flag these three to the owner explicitly.

## Verification (every pull request)

1. `npm ci`, then `npm run lint && npx tsc --noEmit && npm run build` (see the quirk above), then
   both `check_note.py` runs once PR 2 has landed.
2. `npx next start -p 3100` and drive it with headless Chromium from a script kept outside the
   repo: `executablePath: "/usr/bin/google-chrome"` where available, and for WebGL
   `--use-angle=swiftshader --enable-unsafe-swiftshader` (software rendering is slow; allow several
   seconds per scene). Compare console output with the baseline. Look at every screenshot.
3. Keyboard-only pass of the header; reduced-motion pass (`reducedMotion: "reduce"`); a pass with
   WebGL unavailable.
4. Push, open the pull request, wait for the Vercel status, repeat the browser pass on the preview
   URL, then stop and hand the owner the link.

## Out of scope (offer later)

Per-industry pages; a contact form; sound on the home page; updating the claude.ai design-system
artifact; the Next.js upgrade; fixing hydration warning #418; deleting the dead components.
