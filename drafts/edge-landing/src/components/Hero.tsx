import { Arrow, LinkButton } from "./Button";
import { TelemetryCard } from "./TelemetryCard";

const PROOF_POINTS = ["Hardware-agnostic", "Newco-owned software & pipelines", "Pilot-ready today"];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden border-b border-rule">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:pt-20 lg:pb-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
            <span className="h-1.5 w-1.5 rounded-full bg-event" aria-hidden="true" />
            Event-driven edge intelligence
          </p>
          <h1 id="hero-title" className="mt-6 text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
            Real-time perception at milliwatts, trained on your{" "}
            <span className="text-signal">best operators.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-ink-2">
            Change-based sensing and compact edge models perceive, decide and act on the device. A static scene costs
            almost nothing, raw audio and video stay local, and only compact events leave the site, so you stop
            trading latency against power against bandwidth.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="#contact" className="px-5 py-3">
              Start a Pilot Conversation
              <Arrow />
            </LinkButton>
            <LinkButton href="#capabilities" variant="secondary" className="px-5 py-3">
              Explore Capabilities
            </LinkButton>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-6">
            {PROOF_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2 text-sm font-medium text-ink-2">
                <svg viewBox="0 0 16 16" className="h-4 w-4 text-event" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <TelemetryCard />
      </div>
    </section>
  );
}
