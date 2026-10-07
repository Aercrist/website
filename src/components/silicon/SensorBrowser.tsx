"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, LazyMotion, domMax, m } from "motion/react";
import {
  fitLabel,
  MODALITIES,
  RANK_HINTS,
  rankOf,
  SENSORS,
  type SensorFit,
  type SensorRank,
} from "@/lib/silicon/sensors";
import { Mark, MODALITY_MARKS } from "@/components/silicon/Mark";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { Reveal, useMotionEnabled } from "@/components/silicon/fx/Reveal";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

const RANKS: { id: SensorRank | "all"; label: string }[] = [
  { id: "core", label: "Best fit" },
  { id: "possible", label: "Needs extra hardware" },
  { id: "rare", label: "Use a summary" },
  { id: "all", label: "All sensors" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

function FitTag({ fit }: { fit: SensorFit }) {
  const label = fitLabel(fit);
  if (fit === "Native") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-si-accent/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-si-accent">
        <span className="size-1.5 shrink-0 bg-si-accent" aria-hidden />
        {label}
      </span>
    );
  }
  if (fit === "Needs front-end") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-si-teal-deep/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-si-muted">
        <span className="size-1.5 shrink-0 bg-si-teal-deep" aria-hidden />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center border border-si-fg/25 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-si-fg">
      {label}
    </span>
  );
}

export function SensorBrowser({ index }: { index?: string }) {
  const [rank, setRank] = useState<SensorRank | "all">("core");
  const [query, setQuery] = useState("");
  const [mods, setMods] = useState<string[]>([]);
  const play = useMotionEnabled();

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SENSORS.filter((s) => {
      const hay = `${s.name} ${s.modality} ${s.iface} ${s.fit} ${s.blurb}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (mods.length && !mods.includes(s.modality)) return false;
      if (rank !== "all" && rankOf(s.id) !== rank) return false;
      return true;
    });
  }, [rank, query, mods]);

  function toggleMod(mod: string) {
    setMods((prev) => (prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]));
  }

  return (
    <LazyMotion features={domMax} strict>
      <section id="sensors" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index={index}>Sensors</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>What we can connect to the chip</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
              Browse the sensors we design for. Some connect directly to the chip. Some need extra
              electronics in front of it. A few produce so much raw data that the chip should only
              receive a short summary.
            </p>
          </Reveal>

          <div
            className="relative mt-10 grid grid-cols-2 gap-1 border border-si-line bg-white p-1 sm:flex sm:w-fit sm:flex-wrap"
            role="tablist"
            aria-label="Sensor rank"
          >
            {RANKS.map((tab) => {
              const on = rank === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={cn(
                    "relative min-h-11 px-3 py-2 text-left text-sm sm:px-4",
                    on ? "text-si-paper" : "text-si-muted hover:text-si-fg",
                  )}
                  onClick={() => setRank(tab.id)}
                >
                  {on ? (
                    <m.span
                      layoutId="si-sensor-rank"
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-si-fg"
                      transition={{ layout: { duration: play ? 0.35 : 0, ease: EASE } }}
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <aside className="si-spotlight relative h-fit border border-si-line bg-white p-4 lg:sticky lg:top-24" onPointerMove={spotMove}>
              <Ticks className="text-si-accent/70" />
              <span className="si-spot-soft" aria-hidden />
              <label className="relative z-10 grid gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-si-muted">Search</span>
                <span className="relative">
                  <svg
                    className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-si-muted"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3-3" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="array, thermal, RF"
                    className="min-h-11 w-full border border-si-line bg-si-bg py-2 pl-9 pr-3 text-sm text-si-fg outline-none placeholder:text-si-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-si-cta"
                  />
                </span>
              </label>
              <fieldset className="relative z-10 mt-5 border-0 p-0">
                <legend className="font-mono text-[11px] uppercase tracking-widest text-si-muted">Modality</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MODALITIES.map((mod) => {
                    const on = mods.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        aria-pressed={on}
                        className={cn(
                          "min-h-11 border px-2.5 py-1.5 text-xs",
                          on
                            ? "border-si-accent bg-si-bg text-si-accent"
                            : "border-si-line text-si-muted hover:text-si-fg",
                        )}
                        onClick={() => toggleMod(mod)}
                      >
                        {mod}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </aside>

            <div className="min-w-0">
              <div className="mb-3 flex flex-col gap-1 text-sm text-si-muted sm:flex-row sm:items-baseline sm:justify-between">
                <p className="tabular-nums">{items.length} in this view</p>
                <p className="max-w-md sm:text-right">{RANK_HINTS[rank]}</p>
              </div>
              {items.length === 0 ? (
                <p className="border border-si-line bg-white p-6 text-si-muted">
                  No sensors match. Clear the search or pick another group.
                </p>
              ) : (
                <m.div layout={play} className="grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {items.map((s) => (
                      <m.article
                        key={s.id}
                        layout={play}
                        initial={play ? { opacity: 0, y: 8 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        exit={play ? { opacity: 0, y: 4 } : { opacity: 1 }}
                        transition={{ duration: play ? 0.2 : 0, ease: EASE }}
                        className="si-spotlight relative flex h-full min-h-40 min-w-0 flex-col border border-si-line bg-white p-4"
                        onPointerMove={spotMove}
                      >
                        <Ticks className="text-si-accent/60" />
                        <span className="si-spot-soft" aria-hidden />
                        <span className="relative z-10 inline-flex size-10 shrink-0 items-center justify-center border border-si-line bg-si-bg text-si-accent">
                          <Mark name={MODALITY_MARKS[s.modality] ?? "dots"} className="size-5! shrink-0" />
                        </span>
                        <h3 className="relative z-10 mt-3 text-base font-medium text-si-fg">{s.name}</h3>
                        <p className="relative z-10 mt-1.5 text-sm leading-relaxed text-si-muted">{s.blurb}</p>
                        <div className="relative z-10 mt-auto flex flex-wrap gap-1.5 pt-3">
                          <span className="border border-si-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-si-muted">
                            {s.modality}
                          </span>
                          <FitTag fit={s.fit} />
                        </div>
                      </m.article>
                    ))}
                  </AnimatePresence>
                </m.div>
              )}
            </div>
          </div>
        </Shell>
      </section>
    </LazyMotion>
  );
}
