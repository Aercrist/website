"use client";

import { Mark, type MarkName } from "@/components/silicon/Mark";
import { Ticks } from "@/components/silicon/fx/chrome";
import { spotMove } from "@/components/silicon/fx/spot";

const PIPELINE_POINTS = [
  "A new core every three months",
  "Each one built for your latest model",
  "Each one better than the last",
];

const OFFERINGS: { icon: MarkName; audience: string; title: string; body: string }[] = [
  {
    icon: "stack",
    audience: "For AI labs",
    title: "Design services",
    body: "We design a core for your next model, together with your team.",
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
    body: "We sell cores for transformers and large language models, in a data centre, on a device or at the edge.",
  },
];

function PipelineOffer() {
  return (
    <article
      className="si-border-beam si-spotlight relative grid h-full gap-8 bg-si-night-2 p-5 shadow-[0_0_48px_rgba(0,190,117,0.12)] md:grid-cols-2 md:gap-10 md:p-8"
      onPointerMove={spotMove}
    >
      <div aria-hidden className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-60" />
      <Ticks />
      <span className="si-spot" aria-hidden />
      <div className="relative z-10 min-w-0">
        <span className="inline-flex size-11 items-center justify-center border border-si-hair bg-si-night-3 text-si-cta">
          <Mark name="pipeline" className="size-5" />
        </span>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-si-teal">For AI labs</p>
        <h3 className="mt-2 text-2xl font-semibold text-si-paper">Core pipeline</h3>
        <p className="mt-3 max-w-[46ch] text-pretty text-base leading-relaxed text-si-mist">
          We build a pipeline that designs and ships a new core every three months, so your silicon
          keeps pace with your models.
        </p>
        <a
          href="#pipeline"
          className="group mt-5 inline-flex min-h-11 items-center gap-2 text-sm text-si-teal hover:text-si-paper"
        >
          See the pipeline
          <svg
            viewBox="0 0 24 24"
            className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </a>
      </div>
      <ul className="relative z-10 grid content-center gap-4 border-t border-si-hair pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-10">
        {PIPELINE_POINTS.map((point) => (
          <li key={point} className="flex items-center gap-3 text-base text-si-paper md:text-lg">
            <span aria-hidden className="size-2 shrink-0 bg-si-cta shadow-[0_0_10px_rgba(0,190,117,0.7)]" />
            {point}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function Offerings() {
  return (
    <ul className="mt-12 grid gap-3 md:grid-cols-3 lg:gap-4">
      <li className="min-w-0 md:col-span-3">
        <PipelineOffer />
      </li>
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
