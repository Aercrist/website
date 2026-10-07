"use client";

import { useEffect, useRef, useState } from "react";
import { Ticks } from "@/components/silicon/fx/chrome";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

const STEPS = [
  {
    n: "01",
    title: "Study and demo",
    body: "You share your sensors, sample data and current model, and tell us what the aircraft has to do on board. We optimize a network for that job, demonstrate it on your data, and write the chip specification: what it must run, within what power and weight.",
  },
  {
    n: "02",
    title: "Prototype on your aircraft",
    body: "We fit a prototype board that runs the optimized network on your aircraft, so you can fly it in real conditions before any chip exists. We tune the network until it meets your operational requirements, and you keep the flight data.",
  },
  {
    n: "03",
    title: "Custom chip",
    body: "Once the prototype has proven the design and you are ready to build in volume, we tape out the custom chip: the same pipeline in silicon, made at a commercial foundry and reprogrammable when your models change.",
  },
];

type RailLine = {
  x: number;
  y: number;
  length: number;
  vertical: boolean;
};

function measureRail(ol: HTMLElement): RailLine | null {
  const nodes = Array.from(ol.querySelectorAll<HTMLElement>("[data-node]")).filter(
    (node) => node.getClientRects().length > 0,
  );
  if (nodes.length < 2) return null;
  const first = nodes[0].getBoundingClientRect();
  const last = nodes[nodes.length - 1].getBoundingClientRect();
  const host = ol.getBoundingClientRect();
  const x1 = first.left + first.width / 2 - host.left;
  const y1 = first.top + first.height / 2 - host.top;
  const x2 = last.left + last.width / 2 - host.left;
  const y2 = last.top + last.height / 2 - host.top;
  const vertical = Math.abs(y2 - y1) > Math.abs(x2 - x1);
  if (vertical) {
    return { x: x1, y: Math.min(y1, y2), length: Math.abs(y2 - y1), vertical: true };
  }
  return { x: Math.min(x1, x2), y: y1, length: Math.abs(x2 - x1), vertical: false };
}

export function ProcessRail() {
  const ref = useRef<HTMLOListElement>(null);
  const [armed, setArmed] = useState(false);
  const [line, setLine] = useState<RailLine | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const measure = () => {
      const next = measureRail(node);
      setLine((current) => {
        if (
          current &&
          next &&
          current.vertical === next.vertical &&
          Math.abs(current.x - next.x) < 0.5 &&
          Math.abs(current.y - next.y) < 0.5 &&
          Math.abs(current.length - next.length) < 0.5
        ) {
          return current;
        }
        return next;
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    let cancelFonts = false;
    void document.fonts?.ready.then(() => {
      if (!cancelFonts) measure();
    });
    return () => {
      cancelFonts = true;
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setArmed(true);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <PauseScope>
      <ol
        ref={ref}
        className={cn(
          "relative mt-14 grid items-stretch gap-12 lg:mt-16 lg:grid-cols-3 lg:gap-8",
          armed && "si-rail-on",
        )}
      >
        {line ? (
          <div
            aria-hidden
            className="pointer-events-none absolute z-0 overflow-hidden"
            style={{
              left: line.x,
              top: line.y,
              width: line.vertical ? 1 : Math.max(line.length, 0),
              height: line.vertical ? Math.max(line.length, 0) : 1,
              transform: line.vertical ? "translateX(-50%)" : "translateY(-50%)",
            }}
          >
            <div className="absolute inset-0 bg-[rgba(105,205,194,0.45)]" />
            <div
              className={cn(
                "si-anim absolute inset-0",
                line.vertical ? "si-rail-fill-y" : "si-rail-fill",
              )}
            />
            {line.vertical ? null : <div className="si-rail-pulse si-anim" />}
          </div>
        ) : null}
        {STEPS.map((step, index) => {
          const last = index === STEPS.length - 1;
          return (
            <li key={step.n} className="relative flex h-full min-w-0 flex-col">
              <article
                className="si-spotlight relative flex h-full min-w-0 flex-1 flex-col border border-si-hair bg-si-night-2 p-5"
                onPointerMove={spotMove}
              >
                <Ticks />
                <span className="si-spot" aria-hidden />
                <span
                  data-node
                  aria-hidden
                  className={cn(
                    "absolute top-7 left-0 z-10 size-3.5 border bg-si-night max-lg:-translate-x-[calc(100%+4px)] lg:top-0 lg:left-5 lg:-translate-y-[calc(100%+12px)]",
                    last
                      ? "border-si-cta bg-si-cta shadow-[0_0_16px_rgba(0,190,117,0.65)]"
                      : "border-si-teal",
                  )}
                />
                {last ? (
                  <>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px bg-si-cta shadow-[0_0_18px_2px_rgba(0,190,117,0.55)]"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-16 bg-[linear-gradient(to_bottom,rgba(0,190,117,0.2),transparent)]"
                    />
                  </>
                ) : null}
                <p
                  className={cn(
                    "relative z-10 font-mono text-[3.25rem] font-light leading-none tracking-[-0.04em] md:text-6xl",
                    last ? "text-si-cta" : "text-si-paper",
                  )}
                >
                  {step.n}
                </p>
                <h3 className="relative z-10 mt-4 text-xl font-semibold text-si-paper">{step.title}</h3>
                <p className="relative z-10 mt-3 max-w-[46ch] text-pretty text-sm leading-relaxed text-si-mist">
                  {step.body}
                </p>
              </article>
            </li>
          );
        })}
      </ol>
    </PauseScope>
  );
}
