import { BRAND } from "../lib/brand";
import { Arrow, Button, LinkButton } from "./Button";
import { SectionHeading } from "./SectionHeading";

const TRACKS = [
  {
    audience: "For commercial & industrial partners",
    title: "Pilot on your site, on your hardware.",
    points: [
      ["Paid scoping pilots", "A defined site, sensor set and success metric, priced up front."],
      ["Co-engineering", "Our team works beside yours to fit models, firmware and integration to your operation."],
      ["Custom edge modules", "Perception and control modules delivered on your hardware or an off-the-shelf edge platform."],
    ],
    cta: { label: "Book a Pilot Scope", href: "#contact" },
  },
  {
    audience: "For investors",
    title: "A repeatable skill-to-edge workflow.",
    points: [
      ["Repeatable workflow", "The same capture → distill → deploy pipeline carries from one vertical to the next."],
      ["Capital-efficient motion", "Paid pilots convert into co-development and deployment contracts."],
      ["Clean ownership", `Newly developed software and pipelines are owned outright by ${BRAND.name}.`],
    ],
    cta: { label: "Request the Investor Deck", href: "" },
  },
];

const PILLARS = [
  {
    title: "Hardware-agnostic integration",
    body: "Runs on microcontroller-class devices, edge SoCs and NPUs, FPGAs, or a partner's own module. We fit the model to your hardware, not the other way round.",
  },
  {
    title: "Newco-owned IP",
    body: `Software, training pipelines and simulation pipelines are developed and owned by ${BRAND.name}, and licensed to partners on clear commercial terms.`,
  },
  {
    title: "Contract-ready from day one",
    body: "Scoped pilots, co-development agreements and deployment licences, with ownership and data terms written down before work starts.",
  },
];

export function CommercialModel({ onInvestorDeck }: { onInvestorDeck: () => void }) {
  return (
    <section id="commercial-model" aria-labelledby="commercial-title" className="scroll-mt-20 border-y border-rule bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="commercial-title"
          eyebrow="Commercial model"
          title="Built to contract, built to own."
          lead="Two ways in, one clean structure underneath: newco-owned software and pipelines, deployed on whatever edge hardware fits the job."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {TRACKS.map((track, i) => (
            <article
              key={track.audience}
              className={`flex flex-col rounded-2xl border p-7 sm:p-9 ${i === 0 ? "border-ink bg-surface" : "border-rule bg-canvas"}`}
            >
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-signal">{track.audience}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-ink">{track.title}</h3>
              <dl className="mt-6 flex-1 divide-y divide-rule border-t border-rule">
                {track.points.map(([term, detail]) => (
                  <div key={term} className="grid gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
                    <dt className="font-semibold text-ink">{term}</dt>
                    <dd className="text-ink-2">{detail}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6">
                {i === 0 ? (
                  <LinkButton href={track.cta.href}>
                    {track.cta.label}
                    <Arrow />
                  </LinkButton>
                ) : (
                  <Button type="button" variant="secondary" onClick={onInvestorDeck}>
                    {track.cta.label}
                    <Arrow />
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>

        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <li key={pillar.title} className="rounded-2xl border border-rule bg-canvas p-6">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <span className="h-2 w-2 rounded-sm bg-event" aria-hidden="true" />
                {pillar.title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{pillar.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
