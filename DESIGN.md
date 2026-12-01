# Design: Aercrist

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: the sensing home page (`/`), a night hero then text bands; Model on Chip (`/model-on-chip`) keeps the Narrative Workflow of the former home page; `/about` is a Long Document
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

## Effects
- Dark bands carry the blueprint grid, grain and a soft green glow; light stages carry the dot field. Cards and figures take corner ticks; dark cards take the cursor spotlight.

## Exports
`src/app/tokens.css` in this project, imported after `@import "tailwindcss"` in `src/app/globals.css`.
