# Aercrist

Clean-sheet silicon and edge systems, shaped around one workload.

Aercrist designs custom ASICs, FPGA pipelines and milliwatt sensor-processors from scratch, in three commercial tracks: Always-On Sensing & Autonomy, Model on Chip, and Deterministic & Ultra-Low-Latency Compute. A compressed program reaches tape-out in as little as four months; the standard build runs 12 to 24 months: a paid three-month architecture study with measured numbers, clean-sheet engineering proven on an FPGA or in the field, then TSMC tape-out.

The design system is locked in `DESIGN.md`; the tokens are in `src/app/tokens.css`.

The public site is this app. The domain is expected to be [aercrist.com](https://aercrist.com). Contact mail is ben@aercrist.com.

## Contact intake

`/contact` builds a scoping brief (track, region, stage, workload) in the browser and opens it as an email to partners@aercrist.com, or copies it (`src/components/ScopeIntake.tsx`). Links can preselect it with `?track=sensing|model|hft|investment` and `?stage=study|build|investment`. No backend.

## Register interest form (not mounted)

`src/components/InterestSection.tsx` posts to a Google Form. Its `formResponse` URL, entry IDs and choice values are in `src/lib/interest-config.ts`, and they must match the live form exactly. The form posts with `no-cors`, so Google's reply can't be read and a mismatch fails without an error.

## Studies and navigation

The home page (`src/app/page.tsx`) is the landing page: one message (partner with us to build AI on low-power chips), the design space, and the free Silicon Twin offer (`src/components/home/SiliconTwin.tsx`) as the one ask. The full company story (the physics thesis, the three tracks, the build ladder and the proof) is How We Build, `src/app/approach/page.tsx`. The tracks are `src/app/sensing/page.tsx` (its verticals' words in `src/components/sensing/use-cases.ts`), `src/app/model-on-chip/page.tsx` and `src/app/deterministic-compute/page.tsx`. Model on Chip, the custom-core offer, is at `src/app/model-on-chip/page.tsx`, with its studies under `src/app/model-on-chip/studies/<slug>/page.tsx` and each share card in `opengraph-image.tsx` beside it. Studies share `post.css` and `note.css` in that folder and the figure components in `src/components/blog`. Add a study by adding a row at the top of `src/app/model-on-chip/studies/posts.ts`: the studies index, the Model on Chip page and the site menu all list from it.

Every page is wrapped in `src/components/PageFrame.tsx` (header, `<main>`, footer). The header menus and the footer both read `src/lib/site-map.ts`, so a new page or file is added there once. Old `/blog/...` and `/market` URLs redirect permanently (`next.config.ts`).

`python3 scripts/check_note.py SLUG` checks after a build that every number on a technical note is in its `data.ts`.

The Ternary Bonsai study has a presentation: a self-contained three.js page in `public/presentations/ternary-bonsai-27b`, served at `/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation` by a rewrite in `next.config.ts`. The study page shows a still of its title slide (`public/images/notes/ternary-bonsai-presentation.webp`) and loads the presentation only when a reader plays it. Its share card is `card.jpg` beside it. Its background music is generated in the browser by `music.js` beside it, driven by the deck's position; `docs/presentation-music.md` documents it.

Plans for site work live in `docs/plans/`.
