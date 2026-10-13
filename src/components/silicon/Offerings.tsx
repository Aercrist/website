"use client";

import { Mark, type MarkName } from "@/components/silicon/Mark";
import { Ticks } from "@/components/silicon/fx/chrome";
import { spotMove } from "@/components/silicon/fx/spot";

const OFFERINGS: { icon: MarkName; audience: string; title: string; body: string }[] = [
  {
    icon: "stack",
    audience: "For AI labs",
    title: "Design services",
    body: "We design a chip for your next model, together with your team.",
  },
  {
    icon: "lock",
    audience: "For AI labs",
    title: "Design licences",
    body: "We license a chip design that carries your model, so you can ship it as silicon.",
  },
  {
    icon: "die",
    audience: "For teams that run models",
    title: "Chips",
    body: "We sell chips for transformers and large language models, in a data centre, on a device or at the edge.",
  },
];

export function Offerings() {
  return (
    <ul className="mt-12 grid gap-3 md:grid-cols-3 lg:gap-4">
      {OFFERINGS.map((offer) => (
        <li key={offer.title} className="min-w-0">
          <article
            className="si-spotlight relative flex h-full flex-col border border-si-hair bg-si-night-2 p-5 md:p-6"
            onPointerMove={spotMove}
          >
            <Ticks />
            <span className="si-spot" aria-hidden />
            <span className="relative z-10 inline-flex size-11 items-center justify-center border border-si-hair bg-si-night-3 text-si-teal">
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
