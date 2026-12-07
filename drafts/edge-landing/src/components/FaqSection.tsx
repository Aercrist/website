import { useId, useState } from "react";
import { BRAND } from "../lib/brand";
import { SectionHeading } from "./SectionHeading";

const FAQS = [
  {
    q: "What hardware do you run on?",
    a: "Whatever fits the job. Our pipelines target microcontroller-class devices, edge SoCs and NPUs, FPGAs, and partner or off-the-shelf edge modules. We size the model to your power, latency and cost budget, and integrate with the sensors and controllers you already run.",
  },
  {
    q: "Where does our data go?",
    a: "Raw audio, video and sensor streams stay on the device. Only compact events leave the site: what changed, where, when, and how confident the model is. During capture, the logs we train on are handled under the data terms agreed in your pilot contract.",
  },
  {
    q: "How long does a pilot take?",
    a: "A scoping session defines the site, the sensors, the decision to automate and the metric that counts as success. The pilot then runs in three phases, capture, distill and deploy, on a timeline agreed up front and sized to your site and hardware.",
  },
  {
    q: "Who owns the IP?",
    a: `${BRAND.name} owns the software, training pipelines and simulation pipelines it develops, and licenses them to partners on clear commercial terms. Your raw data stays yours. Ownership of anything co-developed is written into the agreement before work starts.`,
  },
  {
    q: "What do you need from our team?",
    a: "Access to the site and the sensors, a few sessions with the operators whose judgement we are capturing, and one technical contact for integration. We bring the capture tooling, the models and the deployment.",
  },
  {
    q: "Does it work with our existing systems?",
    a: "Yes. Events arrive in the format your stack expects, whether that is a control system, a robot controller, a message bus or an alerting tool, so the edge system slots into the workflow you already have.",
  },
];

export function FaqSection() {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 border-y border-rule bg-surface py-24 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <SectionHeading
          id="faq-title"
          eyebrow="FAQ"
          title="The questions every pilot starts with."
          lead={
            <>
              Something else? Write to{" "}
              <a className="font-medium text-signal underline underline-offset-4 hover:text-signal-strong" href={`mailto:${BRAND.email}`}>
                {BRAND.email}
              </a>
              .
            </>
          }
        />
        <div className="divide-y divide-rule border-y border-rule">
          {FAQS.map((item, i) => {
            const expanded = open === i;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    aria-expanded={expanded}
                    aria-controls={`${id}-a${i}`}
                    onClick={() => setOpen(expanded ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-semibold text-ink transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-rule-strong transition-transform duration-200 ${expanded ? "rotate-45 border-signal text-signal" : ""}`}
                    >
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M8 3v10M3 8h10" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  hidden={!expanded}
                  className="pb-6 pr-12 leading-relaxed text-ink-2"
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
