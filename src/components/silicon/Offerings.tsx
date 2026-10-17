"use client";

import { Mark, type MarkName } from "@/components/silicon/Mark";
import { Ticks } from "@/components/silicon/fx/chrome";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

const DESIGN_OPTIONS: {
  icon: MarkName;
  name: string;
  title: string;
  body: string;
  featured?: boolean;
}[] = [
  {
    icon: "die",
    name: "Single run",
    title: "One core.",
    body: "Designed around your next model, and taken to tape-out.",
  },
  {
    icon: "pipeline",
    name: "Core production line",
    title: "A new core every three months.",
    body: "Each one built for your latest model, and better than the last.",
    featured: true,
  },
];

const OFFERINGS: { icon: MarkName; audience: string; title: string; body: string }[] = [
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

function DesignServices() {
  return (
    <article
      className="si-spotlight relative h-full border border-si-hair bg-si-night-2 p-5 md:p-8"
      onPointerMove={spotMove}
    >
      <div aria-hidden className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-50" />
      <Ticks />
      <span className="si-spot" aria-hidden />
      <div className="relative z-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
        <div className="min-w-0">
          <span className="inline-flex size-11 items-center justify-center border border-si-hair bg-si-night-3 text-si-teal">
            <Mark name="stack" className="size-5" />
          </span>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-si-teal">For AI labs</p>
          <h3 className="mt-2 text-2xl font-semibold text-si-paper">Design services</h3>
          <p className="mt-3 max-w-[46ch] text-pretty text-base leading-relaxed text-si-mist">
            We design cores for your models, together with your team. Choose one core, or a line of
            them.
          </p>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-0">
          {DESIGN_OPTIONS.map((option) => (
            <li
              key={option.name}
              className={cn(
                "relative flex min-w-0 flex-col p-5",
                option.featured
                  ? "si-border-beam bg-si-night-3 shadow-[0_0_40px_rgba(0,190,117,0.16)]"
                  : "border border-si-hair bg-si-night-3/60",
              )}
            >
              <span
                className={cn(
                  "inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]",
                  option.featured ? "text-si-cta" : "text-si-teal",
                )}
              >
                <Mark name={option.icon} className="size-4 shrink-0" />
                {option.name}
              </span>
              <p className="mt-4 text-xl font-light tracking-[-0.01em] text-balance text-si-paper">
                {option.title}
              </p>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-si-mist">{option.body}</p>
              {option.featured ? (
                <a
                  href="#production-line"
                  className="group mt-auto inline-flex min-h-11 items-center gap-2 pt-3 text-sm text-si-teal hover:text-si-paper"
                >
                  See the production line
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
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Offerings() {
  return (
    <ul className="mt-12 grid gap-3 md:grid-cols-2 lg:gap-4">
      <li className="min-w-0 md:col-span-2">
        <DesignServices />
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
