# Design: Aercrist

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: the landing page (`/`) says "Real-time AI at milliwatts, trained on your best operators.": raw sensor streams and operator judgement turned into perception and closed-loop control that run on the device. A paper hero with two CTAs (Start a Pilot Conversation, Explore Capabilities) beside the live telemetry card (`src/components/landing/EdgeTelemetry.tsx`: a raw stream to the cloud against an event-driven edge lane that wakes and sends 64 bytes), the "Where it runs" application chips, then a sticky jump bar (Capabilities, How It Works, Commercial Model, FAQ, with Investor Deck and Book a Pilot Scope). Then capabilities (four cells), how it works (three stages, night band), the commercial model (partner and investor tracks on the tier cards, three IP pillars), the edge budget explorer (`EdgeBudget.tsx`: a native radio group and CSS `:has()`, raw streaming against event-driven on power, backhaul and latency), the FAQ (native `<details>`), and the pilot form on the night band (`PilotIntake.tsx`: the brief opens as an email to partners@aercrist.com and the form confirms at once). The free Silicon Twin (`src/components/home/SiliconTwin.tsx`) closes Model on Chip, after the open studies. Everything else is one click away in the header. How We Build (`/approach`) holds the full company story: a night hero with the architecture plate (`src/components/overview/ArchitecturePlate.tsx`, an inline SVG on an ordered-dither ground, one workload at a time via a native radio picker and CSS `:has()`); the physics thesis; the three commercial tracks; how a build works (the study first, 12 to 24 months end to end to custom silicon); public engineering proof; the close. Sensing & Autonomy (`/sensing`) keeps the former sensing home page: the night hero with the signal treatment's scene; the spec row; tiered wake-up (with the signal strip); the four verticals (the viewer, on the night band); how it fits; the engagement band; the close line. Deterministic Compute (`/deterministic-compute`) follows the same bands, with the jitter plate (`JitterPlate.tsx`) in its hero. Bands alternate night, paper, light green; Model on Chip (`/model-on-chip`) keeps the Narrative Workflow of the former home page; `/about` is a Long Document
- Theme: brand (the Aercrist brand board: mint paper, deep-green ink, one bright green signal, a night band)
- Axes: light/grotesk-sans/chromatic-green · posture: restrained

## Tokens
`src/app/tokens.css` is the source of truth, written as a Tailwind 4 `@theme static` block so every colour, face and size is also a utility. The roles:
```css
:root {
  --color-paper: oklch(98.2% 0.017 178.3);  --color-paper-2: oklch(95.6% 0.02 176);  --color-paper-3: oklch(92.6% 0.022 174);
  --color-ink: oklch(31.4% 0.054 169.8);  --color-ink-2: oklch(42% 0.075 170);  --color-muted: oklch(51.6% 0.094 169.5);  --color-rule: oklch(87.5% 0.018 170);
  --color-accent: oklch(70.6% 0.167 157.3);  --color-accent-ink: oklch(31.4% 0.054 169.8);  --color-focus: oklch(48% 0.12 160);
  --color-night: oklch(16.4% 0.021 171.7);  --color-mist: oklch(83.3% 0.026 171.8);  --color-teal: oklch(78.5% 0.096 186.1);
  --font-display: IBM Plex Sans 300;  --font-body: IBM Plex Sans 400 and 600;  --font-outlier: IBM Plex Mono, for figures only;
  --radius-card: 8px;  --radius-input: 8px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: none;
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`. `.band-night` re-points paper, ink, rule and focus at the night colours, so anything inside it swaps in one rule.

## Controls
- Primary: the bright green accent fill, deep-green text, pill, 48px; one per screen.
- Secondary: outlined in the rule colour, same radius and height.
- Focus: a 2px ring in `--color-focus` (dark green on paper, bright green on the night band), never animated.

## Motion
- Character: alive, by the owner's choice. The silicon effects in `src/app/silicon-fx.css` run: the animated die in the hero, the balance chip, the comet beams on the co-design diagram, the glowing border beam on the primary button, plus the production-line playhead (14s) with its pause button. Every loop pauses off-screen (`PauseScope`) and stops under reduced motion. No scroll reveals.

- Model on Chip's design space (`src/components/home/DesignSpace.tsx`): the triangle of power, speed and capacity beside the balance chip (`src/components/silicon/fx/BalanceChip.tsx`), which is redrawn for the balance the crosshair picks. On first view the crosshair makes one tour of the corners; any input stops it. The die stops off-screen, and under reduced motion there is no tour and each change is a still outline.

- Model on Chip's inference field (`src/components/home/InferenceField.tsx`): one decode step through a core, drawn in type on a canvas laid out with pretext. Static at rest; hover runs a token through it (on touch, once on first view and on each tap). Loads lazily, stops off-screen and stays still under reduced motion.

## Signal treatment
The sensing pages' look: a CRT screen showing a sensor's world, after the Ternary Bonsai presentation and the owner's gallery of CRT photographs (`docs/plans/sensing-aesthetic-reference.webp`). It lives in `src/components/sensing/`.

- Where: the Sensing & Autonomy page (`/sensing`) only: the hero, and the verticals viewer (`UseCaseViewer.tsx`: the four verticals and their use cases beside one stage, with labels that follow the scene, a status, and Pause, Rotate and Reset buttons; drag turns the view, no zoom, and vertical swipes still scroll). Not on Model on Chip, the studies, About, Press or Contact.
- Look: the night band, drawn as a screen. Ground is a surface in an ordered (Bayer) dither, so brightness reads as density; parts are lit wireframes and hologram surfaces in the brand green and teal; a CRT pass adds scanlines, a soft bloom (on capable machines) and a vignette that fades into `--color-night`, so the canvas meets the page without a seam. No barrel distortion, power-on squeeze or glitch: HTML labels must line up with the picture.
- Colour means something: a quiet frame is green and teal only. `--color-signal-amber` marks an event (something was sensed) and `--color-signal-magenta` marks the alert being sent. Shaders read both only through the shared `uEvent` and `uAlert` uniforms, which the engine holds at zero while quiet, so no scene can show alert colour when nothing is happening. The RGB shadow mask and chromatic aberration rise with them, and nowhere else. Never on text, never in a button. The brand teal and the gallery cyan are nearly one hue, so there is no separate cyan.
- Scene contract (`gl/types.ts`): each scene tells one story on a loop of about twelve seconds: quiet, event, alert, settle. The engine owns the clock; a scene's `update` is a pure function of the beat (time, phase, the two envelopes, the loop number) with seeded randomness, so posters can be reproduced.
- Engine (`gl/engine.ts`): one canvas per scene, created and removed by the engine. three (pinned, `three@0.187.0`) is imported only from `gl/` and reached by a dynamic import from the component's effect, so it is one lazy chunk no other route loads. The quality tier is chosen once (a coarse pointer or a small machine gets no bloom, no multisampling and a lower pixel budget). Colour management is off: the shaders are display-referred, with colours read from the tokens.
- Motion: the scene animates only on screen and in a visible tab. The pointer disturbs the ground, and the camera leans a little toward it. Scenes carry no caption on commercial pages; the words beside them say what they show.
- Words: every industry's words live in `src/components/sensing/use-cases.ts` and are server-rendered, so the section reads in full without script.
- Fallbacks: a poster (`public/images/sensing/*.webp`) sits under every canvas and is all there is under reduced motion (three is never fetched), without WebGL, or after a lost context. Posters come from `node scripts/sensing_posters.mjs <url>` against a running build, which also writes the home share card (`og.jpg`). Never compare posters by bytes.

## Effects
- Dark bands carry the blueprint grid, grain and a soft green glow; light stages carry the dot field. Cards and figures take corner ticks; dark cards take the cursor spotlight.

## Exports
`src/app/tokens.css` in this project, imported after `@import "tailwindcss"` in `src/app/globals.css`.
