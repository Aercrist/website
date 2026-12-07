import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

type Capability = { title: string; body: string; tags: string[]; icon: ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const CAPABILITIES: Capability[] = [
  {
    title: "Event-driven multi-modal perception",
    body: "We process asynchronous change streams from vision, multi-channel acoustics, inertial, RF and auxiliary sensors locally. Compute follows what changes, so a static background costs near-zero.",
    tags: ["Vision", "Acoustic arrays", "Inertial", "RF & auxiliary"],
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" {...stroke} aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M5 12a7 7 0 0 1 7-7M19 12a7 7 0 0 1-7 7M2 12a10 10 0 0 1 10-10M22 12a10 10 0 0 1-10 10" />
      </svg>
    ),
  },
  {
    title: "Milliwatt-to-low-watt execution",
    body: "Tiered pipelines stay dormant until a cheap sentinel sees meaningful change, then wake only the stage they need. Built for battery, energy-harvesting and bandwidth-limited deployments.",
    tags: ["Tiered wake-up", "Battery & solar", "Energy harvesting"],
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" {...stroke} aria-hidden="true">
        <rect x="3" y="7" width="16" height="10" rx="2" />
        <path d="M21 10v4M7 12h3l1-2 1.5 4 1-2H16" />
      </svg>
    ),
  },
  {
    title: "Expert-to-edge skill distillation",
    body: "We capture the tacit intuition of your best operators from sensor and control logs, and distill it into fast, repeatable inference and control policies that run on the device.",
    tags: ["Operator logs", "Control policies", "Closed-loop"],
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" {...stroke} aria-hidden="true">
        <circle cx="7" cy="7" r="3" />
        <path d="M2 20a5 5 0 0 1 10 0M14 9h7M14 13h5M14 17h7" />
      </svg>
    ),
  },
  {
    title: "Rapid field-to-deployment velocity",
    body: "Real-world sensor capture and synthetic data pipelines feed straight into training, so systems move from first recording to field-tested edge deployment quickly.",
    tags: ["Field capture", "Synthetic data", "Field-tested"],
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" {...stroke} aria-hidden="true">
        <path d="M4 18l5-5 4 4 7-9" />
        <path d="M15 8h5v5" />
      </svg>
    ),
  },
];

export function CapabilitiesGrid() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="scroll-mt-20 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="capabilities-title"
          eyebrow="Capabilities"
          title="Sense locally. Decide in real time. Send only what matters."
          lead="Four capabilities, one discipline: put the intelligence where the signal is, and spend energy only when the world changes."
        />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2">
          {CAPABILITIES.map((cap, i) => (
            <li key={cap.title} className="group relative bg-surface p-7 transition-colors hover:bg-canvas sm:p-9">
              <div className="flex items-start justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-signal-soft text-signal">{cap.icon}</span>
                <span className="font-mono text-xs text-ink-3">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-ink">{cap.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{cap.body}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {cap.tags.map((tag) => (
                  <li key={tag} className="rounded-md border border-rule bg-canvas px-2 py-1 font-mono text-[11px] text-ink-2">
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
