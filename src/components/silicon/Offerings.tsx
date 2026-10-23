"use client";

import { Mark, type MarkName } from "@/components/silicon/Mark";
import { Ticks } from "@/components/silicon/fx/chrome";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

const OFFERINGS: { icon: MarkName; audience: string; title: string; body: string; featured?: boolean }[] = [
  {
    icon: "pipeline",
    audience: "Design services for AI labs",
    title: "Core production line",
    body: "A new core every three months, each one built for your latest model and better than the last.",
    featured: true,
  },
  {
    icon: "stack",
    audience: "Design services for AI labs",
    title: "Single run",
    body: "One core, designed around your next model, together with your team, and taken to tape-out.",
  },
  {
    icon: "lock",
    audience: "For AI labs",
    title: "Design licences",
    body: "We license a core design that carries your model, so you can ship it as silicon.",
  },
  {
    icon: "die",
    audience: "For teams that run models",
    title: "Cores",
    body: "Cores for transformers and large language models, in a data centre, on a device or at the edge.",
  },
];

export function Offerings() {
  return (
    <ul className="mt-12 grid gap-3 md:grid-cols-2 lg:gap-4">
      {OFFERINGS.map((offer) => (
        <li key={offer.title} className="min-w-0">
          <article
            className={cn(
              "si-spotlight relative flex h-full flex-col bg-si-night-2 p-5 md:p-6",
              offer.featured ? "si-border-beam si-cta-glow" : "border border-si-hair",
            )}
            onPointerMove={spotMove}
          >
            <Ticks />
            <span className="si-spot" aria-hidden />
            <span
              className={cn(
                "relative z-10 inline-flex size-11 items-center justify-center border border-si-hair bg-si-night-3",
                offer.featured ? "text-si-cta" : "text-si-teal",
              )}
            >
              <Mark name={offer.icon} className="size-5" />
            </span>
            <p className="relative z-10 mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-si-teal">
              {offer.audience}
            </p>
            <h3 className="relative z-10 mt-2 text-xl font-semibold text-si-paper">{offer.title}</h3>
            <p className="relative z-10 mt-3 max-w-[46ch] text-pretty text-sm leading-relaxed text-si-mist">
              {offer.body}
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
