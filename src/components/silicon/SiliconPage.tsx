import { CoDesignDiagram } from "@/components/silicon/CoDesign";
import { DesignSpace } from "@/components/silicon/DesignSpace";
import { Offerings } from "@/components/silicon/Offerings";
import { Pipeline } from "@/components/silicon/Pipeline";
import { DieVisual } from "@/components/silicon/fx/DieVisual";
import { PauseScope } from "@/components/silicon/fx/PauseScope";

const FACTS = [
  {
    term: "Memory beside the compute",
    detail:
      "Weights sit next to the circuits that use them, and those circuits work only when there is something to compute.",
  },
  {
    term: "No weights file to copy",
    detail: "The model is built into the core, so there is no file to lift. That raises the cost of copying it.",
  },
];

/* What a buyer receives with each core. No values are claimed here: the rows say what gets measured and stated. */
const SHEET = [
  { term: "Model", detail: "Yours, as you deliver it" },
  { term: "Balance", detail: "Power, speed and capacity, from stage 1" },
  { term: "Set in silicon", detail: "What we agreed in stage 2" },
  { term: "Energy per token", detail: "Measured on the silicon, not estimated" },
  { term: "Conditions", detail: "Precision, batch size and the power counted" },
];

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

export function SiliconPage() {
  return (
    <>
      <section id="top" className="hero hero--die band-night">
        <PauseScope className="relative">
          <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
          <div aria-hidden className="hero__glow pointer-events-none absolute inset-x-0 top-0" />
          <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
          <div className="container relative">
            <div className="hero__text">
              <h1>Your model, sealed in a core.</h1>
              <p className="lead">One brain-inspired core for your model, or a production line of them.</p>
              <div className="hero__actions">
                <a href="#interest" className="btn btn--accent si-border-beam si-cta-glow">
                  Request a briefing
                </a>
                <a href="#production-line" className="btn">
                  See the production line
                  <Arrow />
                </a>
              </div>
            </div>
            <div className="hero__die">
              <DieVisual />
            </div>
          </div>
        </PauseScope>
      </section>

      <section id="production-line" className="line">
        <div className="container">
          <div className="cols head-split head-split--wide">
            <h2>A new core every three months.</h2>
            <p className="lead">Silicon takes years and models take months, so we overlap the work.</p>
          </div>
          <Pipeline />
        </div>
      </section>

      <section id="design-space" className="stage relative">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <div className="container relative">
          <DesignSpace>
            <h2>1. Start from your model.</h2>
            <p className="lead stage-lead">
              We study how it computes, then agree what matters most. With a production line, you can shift the
              balance with each new core.
            </p>
          </DesignSpace>
        </div>
      </section>

      <section id="why" className="stage stage--night band-night relative overflow-hidden">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <div className="container relative">
          <div className="cols head-split">
            <h2>2. Co-design the core.</h2>
            <p className="lead">We decide together what is set in silicon and what stays open to change.</p>
          </div>
          <CoDesignDiagram />
          <dl className="cols facts">
            {FACTS.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="how" className="stage stage--after-night relative">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <div className="container relative">
          <div className="cols sheet">
            <div className="sheet__head">
              <h2>3. Take it to silicon.</h2>
              <p className="lead stage-lead">We complete the design, take it to tape-out and measure the result.</p>
            </div>
            <figure className="sheet__figure">
              <figcaption className="sheet__caption">
                Core datasheet <small>Every core ships with one</small>
              </figcaption>
              <dl className="sheet__rows">
                {SHEET.map((row) => (
                  <div key={row.term}>
                    <dt>{row.term}</dt>
                    <dd>{row.detail}</dd>
                  </div>
                ))}
              </dl>
            </figure>
          </div>
        </div>
      </section>

      <section id="what" className="section--s band-night relative overflow-hidden">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-70" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <div className="container relative">
          <h2>Choose one core, or a line of them.</h2>
          <Offerings />
        </div>
      </section>
    </>
  );
}
