# Aercrist site revamp: references, guardrails and a browser polish loop

This plan is self-contained: the implementer has no access to the conversation that produced it.
Written 10 December 2026. Decisions marked **open** need the owner (Ben Blaine) before the PR that
depends on them starts.

**Kick-off prompt for the implementer:** "Read `docs/plans/site-revamp-taste-system.md` in
`benblaine/aercrist` and carry out the next unfinished pull request in it. Work on a new branch,
open the pull request with before/after screenshots and the Vercel preview link, and stop for my
review. Do not merge."

## The idea

Taste is not invented from a blank screen. Every page in this revamp is built from four inputs, in
this order:

1. **References**: a few real sites whose type, layout, components and motion we study first.
2. **Real component code** for behaviour, never generated from scratch.
3. **Strict guardrails**: design skills plus a hard ban list, checked by machine.
4. **A browser polish loop**: every state screenshotted and fixed before a PR is opened.

Good frontend = references + real component code + strict guardrails + a browser polish loop.

## Context

aercrist.com (repo `benblaine/aercrist`, deployed by Vercel from `master`; Next.js 16 app router,
React 19, TypeScript strict, Tailwind 4 with tokens in `src/app/tokens.css`, page CSS in
`src/app/globals.css`, the locked system in `DESIGN.md`). Pages: `/` (landing), `/sensing`,
`/model-on-chip` (+ `/studies/*`), `/deterministic-compute`, `/approach`, `/about`, `/press`,
`/contact`. The site was built with the Hallmark skill; `DESIGN.md` is its rulebook and stays the
single source of truth. This plan amends it rather than replacing it.

### What stays (do not reopen)

| Asset | Why it stays |
|---|---|
| Brand board: mint paper, deep-green ink, one bright green, night band; IBM Plex Sans and Mono | It is ownable and nobody else in AI silicon looks like this. |
| The design space (triangle steering the live die) on `/` | The owner chose it over alternatives; improve, never replace. |
| The CRT signal treatment and 3D use-case viewer on `/sensing` | Real, specific visuals, not decoration. |
| The free Silicon Twin offer and its ladder to a partner build | The landing page's one ask. |
| Copy rules | No university, lab, researcher, military, defense or space mentions; no "not X" disclaimers; no invented numbers or SLAs; no self-undermining captions; "as little as four months to tape-out" leads every timeline. |

### Baseline audit against the ban list (10 Dec 2026)

| Ban-list item | Where it shows up today |
|---|---|
| Eyebrow text | 19 mono uppercase labels over headings across 6 files (`.eyebrow`, locked in `DESIGN.md`). The biggest single slop tell on the site. |
| Three feature cards | Six 3-column grids: tracks, thesis and stages on `/approach`, the Deterministic Compute path, the Silicon Twin steps, the sensing tiers. |
| Pulse icons | The "live demo" dot and the awake ring on the `/sensing` telemetry card; `si-breathe`. |
| Glowing text and glows | `si-cta-glow` and the border beam on the primary button, `hero__glow`, `footer__glow`. `DESIGN.md` records "alive" motion as the owner's choice. |
| Fake hero dashboards | The `/sensing` telemetry card (`EdgeTelemetry.tsx`): simulated traffic with invented node names (`pump-07`, `gate-03`). |
| Walls of text | The Model on Chip story, `/about`, the `/approach` thesis, the landing FAQ answers. |
| Purple gradients, emojis, Lucide icon spam, fake names | None found. |

## Phase 1: steal the visual DNA first

- The owner picks 3 to 5 reference sites from the deep-tech and developer-infrastructure end of the
  web, sites that sell something hard and technical with restraint. Pull candidates from inspora.design
  and uizze.com. Judge each on type, rhythm and how it shows hardware, not on colour (ours is fixed).
- Run a reference-extraction skill on each pick to recreate its type, layout, components and motion
  for study. Named in the source thread: `extract-taste` by @Ibelick (not yet verified; check before
  installing) and the reference mode in Taste Skill (`Leonxlnx/taste-skill`, verified).
- Write the findings into a new `DESIGN.md` section, "Reference DNA". It covers:
  - the type scale and line lengths we adopt;
  - section rhythm (how pages alternate dense and quiet bands);
  - how numbers and figures are shown;
  - two or three section patterns that replace the 3-up card grid.

  One sentence per finding, each naming the reference it came from.

## Phase 2: real component code for behaviour

Be selective. The site has its own tokens and CSS. Dashboard kits and AI-SaaS screen libraries
(paneloui, affectui) don't fit a deep-tech marketing site; use them only to read.

- **Behaviour primitives only.** Where a page needs disclosure, tabs, a dialog or a menu, take the
  shadcn/ui (Radix) primitive for its keyboard and focus behaviour and style it with our tokens.
  The landing FAQ's native `<details>` is fine as is.
- **Blocks as reading material.** beautifului.dev, beui.dev and rareui.com are for layout ideas
  (none verified yet). Never paste their styling in.
- **Motion.** Emil Kowalski's `animate` and `review-animations` skills (`emilkowalski/skills`,
  verified) and transitions.dev (not verified) for micro-interactions. The die, the triangle tour
  and the CRT scenes keep their current engines.

## Phase 3: load the design skills, write the ban list down

Install into the repo, so every agent session gets them:

| Skill | Source (verified) | Use |
|---|---|---|
| Impeccable | `pbakaus/impeccable` | `critique` and `audit` on every page; its slop detector is the PR gate. |
| Taste Skill | `Leonxlnx/taste-skill` | Art direction against the Phase 1 references; its finish gate. |
| Design engineering, animate, review-animations | `emilkowalski/skills` (aiforui.dev) | Motion and the polish loop. |
| make-interfaces-feel-better | `jakubkrehel/make-interfaces-feel-better` | Concentric radii, optical alignment, tabular numbers. |
| Web design guidelines | `vercel-labs/agent-skills` (`web-design-guidelines`) | Keyboard, focus rings, hit targets. |

Create `CLAUDE.md` at the repo root. It tells every agent to:
- read `DESIGN.md` first;
- run the skills above;
- never ship anything on the ban list.

**Ban list:**
- Purple or rainbow gradients.
- Three feature cards in a row.
- Eyebrow labels over headings.
- Pulsing dots or icons.
- Glowing text or glow halos.
- Emojis.
- Icon-per-bullet lists (Lucide spam).
- Fake hero dashboards or simulated telemetry presented as real.
- Walls of text: no paragraph over 60 words, no section over 150.
- Placeholder people or companies (Sarah Chen, Marcus Chen, Acme).
- The copy rules in "What stays" above.

Where `DESIGN.md` and the ban list disagree, the owner settles it (see **Open decisions**) and
`DESIGN.md` is updated to match, so the two never conflict.

## Phase 4: stress-test and polish in a real browser

Add `scripts/shoot-states.mjs` (Playwright, Chromium). For each page it saves screenshots:
- at 1440, 1024 and 390 px;
- in every interactive state: menus open, the explorer on each option, a FAQ row open, form empty,
  with errors and sent, and reduced motion on;
- with layout shift on load measured by `PerformanceObserver`.

Each PR runs it before and after, and attaches the pairs.

Then Emil Kowalski's polish loop (aiforui.dev/polish), five passes:
1. Break it with worst-case data: long names, long emails, 3-line headings, empty states.
2. Stop layout jump on load.
3. Check mobile feel.
4. Review motion.
5. Fix rough edges.

## Pull requests, in order

Each ends at a Vercel preview and the owner's review. Nothing merges until he says so.

| PR | Scope | Done when |
|---|---|---|
| 0. Guardrails | `CLAUDE.md` with the ban list; the five skills installed; `scripts/shoot-states.mjs`; a baseline `impeccable audit` of every page saved to `docs/plans/audit-baseline.md`. | The audit lists every slop hit by page, matching the table above. |
| 1. Reference DNA | Owner's 3 to 5 references studied; "Reference DNA" added to `DESIGN.md`; token or type-scale changes if the references call for them. | The owner approves the section. |
| 2. Landing `/` | Apply DNA and ban list. Keep hero, chips, design space, Silicon Twin, FAQ. Remove eyebrows; tighten the FAQ answers. | Zero slop-detector hits; Vercel guidelines clean; screenshots of every state. |
| 3. Sensing | Resolve the telemetry card (open decision 3); replace the 3-up tiers with a Phase 1 pattern. | Same gate. |
| 4. Model on Chip and studies | Cut the story by about half and move detail into the studies; one study template. | Same gate. |
| 5. Approach and Deterministic Compute | Replace the 3-up thesis, tracks and path grids. | Same gate. |
| 6. About, Press, Contact, 404 | Long-document pages to the 60/150-word rule; contact form through the polish loop. | Same gate. |
| 7. Site-wide polish | The five-pass loop on every page together; consistency pass on spacing, radii and focus. | No regressions against PR 0's baseline; layout shift on load near zero on every page. |

## Open decisions (owner)

1. **Eyebrows.** The ban list says remove; `DESIGN.md` locks them as a brand device. Recommended:
   remove them all, and keep IBM Plex Mono for figures only.
2. **Glow and "alive" motion.** Recommended: keep the moving die, the triangle tour and the CRT
   scenes (real visuals), and drop the CTA glow, the border beam, the footer and hero glows and
   every pulsing dot.
3. **The `/sensing` telemetry card.** It is a simulated dashboard, exactly what the ban list names.
   Recommended: replace it with a real recorded trace from a field deployment if one exists. Without
   one, cut it and let the existing signal strip carry the idea.
4. **Phase 1 references.** The owner names 3 to 5 sites before PR 1.
5. **Skill installs.** Confirm the repo may carry third-party skills (licences: Impeccable Apache
   2.0; check the others) or whether they live in each developer's own setup.
