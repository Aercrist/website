import { CoDesignDiagram } from "@/components/silicon/CoDesign";
import { DesignSpace } from "@/components/silicon/DesignSpace";
import { Offerings } from "@/components/silicon/Offerings";
import { Pipeline } from "@/components/silicon/Pipeline";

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

export function SiliconPage() {
  return (
    <>
      <section id="top" className="hero band-night">
        <div className="container cols hero__grid">
          <h1>Your model, sealed in a core.</h1>
          <div className="hero__side">
            <p className="lead">One brain-inspired core for your model, or a production line of them.</p>
            <div className="hero__actions">
              <a href="#interest" className="btn btn--accent">
                Register interest
              </a>
              <a href="#production-line" className="btn">
                See the production line
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="production-line" className="line">
        <div className="container">
          <div className="cols head-split head-split--wide">
            <h2>A new core every three months.</h2>
            <p className="lead">Chips take years and models take months, so we overlap the work.</p>
          </div>
          <Pipeline />
        </div>
      </section>

      <section id="design-space" className="stage">
        <div className="container">
          <DesignSpace>
            <h2>1. Start from your model.</h2>
            <p className="lead stage-lead">We study how it computes, then agree what matters most.</p>
          </DesignSpace>
        </div>
      </section>

      <section id="why" className="stage">
        <div className="container">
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

      <section id="how" className="stage">
        <div className="container">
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

      <section id="what" className="section--s band-well">
        <div className="container">
          <h2>Choose one core, or a line of them.</h2>
          <Offerings />
        </div>
      </section>
    </>
  );
}
