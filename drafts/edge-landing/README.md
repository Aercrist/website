# Edge landing page (draft)

A standalone, single-page landing site for an event-driven edge intelligence company. It's built with React 19, TypeScript (strict) and Tailwind CSS 4 on Vite. It is separate from the main Next.js site and has its own toolchain.

```bash
cd drafts/edge-landing
npm install
npm run dev        # local dev server
npm run build      # typecheck (tsc -b) + production build into dist/
npm run preview    # serve dist/
```

## Placeholders

The brand name and contact email live in one place, `src/lib/brand.ts`:

- `BRAND.name`: `[Startup Name]`
- `BRAND.email`: `hello@startupname.example`

Change both there and every component picks them up. Also update the `<title>` in `index.html` and, if you want, the mark in `public/favicon.svg` and `src/components/Logo.tsx`.

## Contact form

The form validates in the browser and shows an instant confirmation. It has no backend yet. To connect one, replace the body of `submitInquiry` in `src/lib/submit.ts` with your POST (CRM, form service or API route).

The form already awaits that function:

- If it resolves, the form shows the confirmation.
- If it throws, the form shows an inline error with the fallback email.

## Structure

`src/App.tsx` composes the page from these components in `src/components/`:

| Component | Section |
| --- | --- |
| `Navbar` | Sticky bar: anchors plus the **Book a Pilot Scope** and **Investor Deck** buttons |
| `Hero` | Headline, CTAs and the live `TelemetryCard` (raw stream vs event-driven edge) |
| `CapabilitiesGrid` | `#capabilities`, four capability cards |
| `WorkflowSteps` | `#how-it-works`, capture → distill → deploy |
| `CommercialModel` | `#commercial-model`, partner and investor tracks plus the IP pillars |
| `ConstraintExplorer` | `#edge-budget`, environment toggles comparing power, backhaul and latency |
| `FaqSection` | `#faq`, accordion |
| `ContactSection` | `#contact`, form with confirmation state |
| `Footer` | Footer |

**Investor Deck** works the same way anywhere on the page: it preselects *Investor* in the form and scrolls to it.

Design tokens (colours, fonts, grid backgrounds) are in `src/index.css` under `@theme`.
