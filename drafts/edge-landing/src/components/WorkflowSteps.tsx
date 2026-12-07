import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    n: "01",
    title: "Instrument & capture",
    body: "We log physical sensor streams alongside your experts' decisions and control actions, in real operating conditions, on your site.",
    out: "Synchronized sensor and operator logs",
  },
  {
    n: "02",
    title: "Distill & optimize",
    body: "We train compact event-driven perception and control models, sized to your power, latency and hardware budget from the first iteration.",
    out: "Edge models that fit the budget",
  },
  {
    n: "03",
    title: "Deploy at the edge",
    body: "Inference runs on the device with sparse event reporting, integrated into your existing hardware, controllers and workflows.",
    out: "A field system that reports events",
  },
];

export function WorkflowSteps() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="relative scroll-mt-20 overflow-hidden bg-night py-24 text-white sm:py-28">
      <div aria-hidden="true" className="bg-grid-night pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="how-title"
          tone="dark"
          eyebrow="How it works"
          title="From your operators' hands to a device that acts on its own."
          lead="Three stages, each ending in something you can measure on site."
        />
        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.n} className="relative flex flex-col rounded-2xl border border-night-rule bg-night-2/70 p-7">
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute top-1/2 -right-6 hidden h-px w-6 bg-gradient-to-r from-event-bright/70 to-transparent lg:block" />
              )}
              <span className="font-mono text-sm text-event-bright">Step {step.n}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-slate-300">{step.body}</p>
              <p className="mt-6 border-t border-night-rule pt-4 font-mono text-xs text-slate-400">
                <span className="text-event-bright">→</span> {step.out}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
