import { InterestSection } from "@/components/InterestSection";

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

      <InterestSection />
    </>
  );
}
