import { useId, useState } from "react";
import { SectionHeading } from "./SectionHeading";

/* The edge budget explorer: pick the environment, see how continuous raw streaming and event-driven local
   processing compare on power draw, backhaul load and response latency. Qualitative on purpose: five levels, from
   minimal to severe, with a sentence on why. A native radio group, so it works with arrow keys and screen readers. */

type Level = 1 | 2 | 3 | 4 | 5;
type Metric = { name: string; raw: Level; edge: Level; why: string };
type Environment = { id: string; label: string; tagline: string; examples: string; metrics: Metric[] };

const LEVELS: Record<Level, string> = { 1: "Minimal", 2: "Low", 3: "Moderate", 4: "High", 5: "Severe" };

const ENVIRONMENTS: Environment[] = [
  {
    id: "offgrid",
    label: "Battery / solar off-grid",
    tagline: "Every milliwatt decides how long the node lives between visits.",
    examples: "Pipeline corridors, remote pumps, environmental and asset monitoring",
    metrics: [
      { name: "Power draw", raw: 5, edge: 1, why: "Encoding and radio run around the clock for raw streaming; event-driven nodes sleep until a sentinel sees change." },
      { name: "Backhaul load", raw: 4, edge: 1, why: "A continuous feed over cellular or satellite, against a few bytes per event." },
      { name: "Response latency", raw: 3, edge: 1, why: "Raw data waits on the round trip to the cloud; the edge decides on the device." },
    ],
  },
  {
    id: "remote",
    label: "Bandwidth-constrained remote",
    tagline: "The link is narrow, shared or intermittent, and the data cannot wait for it.",
    examples: "Mines, offshore and rural sites, field robots beyond reliable coverage",
    metrics: [
      { name: "Power draw", raw: 4, edge: 1, why: "Retrying and buffering a stream the link cannot carry costs energy for nothing." },
      { name: "Backhaul load", raw: 5, edge: 1, why: "Raw video and audio exceed the link; compact events fit through it with room to spare." },
      { name: "Response latency", raw: 5, edge: 1, why: "Queued or dropped frames arrive late or not at all; local inference keeps acting when the link drops." },
    ],
  },
  {
    id: "motion",
    label: "High-speed dynamic motion",
    tagline: "Things move fast, and the decision has to keep up with them.",
    examples: "Autonomous robots, conveyors and sorting lines, rotating machinery",
    metrics: [
      { name: "Power draw", raw: 4, edge: 2, why: "More change means more events, yet the pipeline still spends only on what moved, never on full frames." },
      { name: "Backhaul load", raw: 5, edge: 2, why: "High frame rates multiply the raw stream; events grow with activity, still a small fraction of it." },
      { name: "Response latency", raw: 5, edge: 1, why: "Frame-bound capture plus network delay, against change detected as it happens and acted on locally." },
    ],
  },
];

function Meter({ level, tone, label }: { level: Level; tone: "raw" | "edge"; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 shrink-0 text-xs font-medium text-ink-2 sm:w-36">{label}</span>
      <span className="flex flex-1 gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`h-2.5 flex-1 rounded-sm transition-colors duration-300 ${
              i <= level ? (tone === "raw" ? "bg-ink-3" : "bg-event") : "bg-sunken"
            }`}
          />
        ))}
      </span>
      <span className={`w-16 shrink-0 text-right font-mono text-xs ${tone === "raw" ? "text-ink-2" : "font-semibold text-event"}`}>
        {LEVELS[level]}
      </span>
    </div>
  );
}

export function ConstraintExplorer() {
  const id = useId();
  const [envId, setEnvId] = useState(ENVIRONMENTS[0].id);
  const env = ENVIRONMENTS.find((e) => e.id === envId) ?? ENVIRONMENTS[0];

  return (
    <section id="edge-budget" aria-labelledby="budget-title" className="scroll-mt-20 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="budget-title"
          eyebrow="Edge budget explorer"
          title="Pick your environment. See what raw streaming costs you."
          lead="How continuous raw streaming and event-driven local processing compare on the three budgets that break edge deployments."
        />

        <div className="mt-12 overflow-hidden rounded-2xl border border-rule bg-surface shadow-[0_20px_50px_-35px_rgb(15_23_42/0.35)]">
          <fieldset className="border-b border-rule bg-canvas p-4 sm:p-5">
            <legend className="sr-only">Target environment</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {ENVIRONMENTS.map((e) => (
                <label
                  key={e.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-rule bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-rule-strong has-[:checked]:border-signal has-[:checked]:bg-signal-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal"
                >
                  <input
                    type="radio"
                    name={`${id}-env`}
                    value={e.id}
                    checked={envId === e.id}
                    onChange={() => setEnvId(e.id)}
                    className="h-4 w-4 accent-signal"
                  />
                  {e.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <div className="border-b border-rule p-6 sm:p-8 lg:border-r lg:border-b-0" aria-live="polite">
              <p className="text-xl font-semibold tracking-tight text-ink">{env.tagline}</p>
              <p className="mt-4 text-sm text-ink-2">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-3">Typical sites</span>
                <br />
                {env.examples}
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-xs text-ink-2">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-5 rounded-sm bg-ink-3" aria-hidden="true" /> Continuous raw streaming
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-5 rounded-sm bg-event" aria-hidden="true" /> Event-driven local processing
                </span>
              </div>
            </div>

            <dl className="divide-y divide-rule">
              {env.metrics.map((m) => (
                <div key={m.name} className="p-6 sm:px-8">
                  <dt className="font-semibold text-ink">{m.name}</dt>
                  <dd className="mt-3 space-y-2">
                    <Meter level={m.raw} tone="raw" label="Raw streaming" />
                    <Meter level={m.edge} tone="edge" label="Event-driven edge" />
                    <p className="pt-1 text-sm leading-relaxed text-ink-2">{m.why}</p>
                    <p className="sr-only">
                      Raw streaming: {LEVELS[m.raw]}. Event-driven edge: {LEVELS[m.edge]}.
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
