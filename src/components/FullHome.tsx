// The rewritten home page (October 2026 plan). Not routed while the site is in stealth: render <FullHome /> from src/app/page.tsx and remove STEALTH_REDIRECTS in next.config.ts to switch it on.
import { InterestSection } from "@/components/InterestSection";

const STEPS = [
  {
    term: "Study",
    detail:
      "A short paid study of your model: where the energy goes, what a core around it would look like, and an estimate against what you pay today.",
  },
  {
    term: "Measure",
    detail:
      "Your model running on our design, on an FPGA, with energy per inference measured, not estimated. You decide on the core with numbers in hand.",
  },
  {
    term: "Build",
    detail:
      "We complete the design and take it to tape-out on a mature process. The core loads your weights, so retraining runs on the cores you already have.",
  },
];

const WHY = [
  {
    term: "Power",
    detail:
      "General-purpose processors spend most of their energy moving data. A core shaped around one model keeps memory next to the compute. Designed to use 10–1000x less power, depending on the model.",
  },
  {
    term: "Latency",
    detail: "Predictable, at batch size one. Where every millisecond is the product.",
  },
  {
    term: "Supply and roadmap",
    detail:
      "Your model runs on hardware you own, on a mature manufacturing process with capacity available. Your models and your data stay on your own hardware.",
  },
];

export function FullHome() {
  return (
    <>
      <section id="top" className="hero band-night">
        <div className="container cols hero__grid">
          <h1>Cores designed around your model.</h1>
          <div className="hero__side">
            <p className="lead">
              For companies that run their own AI model where power, latency or cost per inference is the limit.
            </p>
            <p className="hero__body">
              We design the core around your model and take it from study to silicon. You see measured results on
              your own model before any silicon is made. Our cores load your weights, so a retrain doesn&apos;t mean
              new silicon.
            </p>
            <div className="hero__actions">
              <a href="#interest" className="btn btn--accent">
                Tell us what you run
              </a>
              <a href="#how" className="btn">
                How it works
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="why" className="section">
        <div className="container">
          <h2 className="section__head">If the model is your product, the hardware is your cost base.</h2>
          <dl className="cols facts facts--three">
            {WHY.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="how" className="section band-night">
        <div className="container cols how">
          <div className="how__head">
            <h2 className="section__head">Study, measure, build.</h2>
            <p className="lead how__close">We take on a small number of design partners. We&apos;re choosing the first now.</p>
          </div>
          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.term}>
                <span className="steps__number" aria-hidden>
                  {index + 1}
                </span>
                <h3>{step.term}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="who" className="section">
        <div className="container cols head-split">
          <h2 className="section__head who__head">Where a core wins.</h2>
          <p className="lead who__text">
            The biggest gains are where the model fits on the core and memory sits next to the compute: robotics and
            devices, voice and sensing, on-prem systems where latency is the product, and any workload with a power
            cap. If your model runs in a data centre at scale, the same approach applies; we&apos;ll tell you what the
            number is for your case, and if the economics don&apos;t work at your volume, we&apos;ll say so.
          </p>
        </div>
      </section>

      <InterestSection />
    </>
  );
}
