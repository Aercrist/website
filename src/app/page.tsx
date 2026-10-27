import { InterestSection } from "@/components/InterestSection";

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

export default function Page() {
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

      <InterestSection />
    </>
  );
}
