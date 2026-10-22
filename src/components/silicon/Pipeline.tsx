"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Mark } from "@/components/silicon/Mark";
import { cn } from "@/lib/silicon/cn";

/* Each core passes through four stages, one quarter each, and a new core starts every quarter.
   Once the pipeline is full, every stage is busy and one core ships every three months. */
const STAGES = [
  { label: "Model", className: "stage-model" },
  { label: "Design", className: "stage-design" },
  { label: "Tape-out", className: "stage-tapeout" },
  { label: "Silicon", className: "stage-silicon" },
];

const QUARTERS = 7;
const CORES = Array.from({ length: QUARTERS }, (_, index) => index);
const FULL_FROM = STAGES.length - 1;

// One sweep crosses all the quarters. Each shipped core flashes as the playhead passes it.
const SWEEP_SECONDS = QUARTERS * 2;

/* The sweep runs only while the figure is on screen, not hovered or focused, and not paused.
   Without script it never starts, so the figure is a still diagram. */
function useLoop(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [held, setHeld] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    setReady(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return {
    ready,
    held,
    running: ready && seen && !hover && !focus && !held,
    toggle: () => setHeld((value) => !value),
    handlers: {
      onPointerEnter: () => setHover(true),
      onPointerLeave: () => setHover(false),
      onFocus: () => setFocus(true),
      onBlur: () => setFocus(false),
    },
  };
}

function Timeline() {
  return (
    <div className="tl" aria-hidden>
      <div className="tl__labels">
        <div className="tl__head" />
        <div className="tl__quarters" />
        <div className="tl__rows">
          {CORES.map((core) => (
            <div key={core} className="tl__label">
              Core {core + 1}
            </div>
          ))}
        </div>
        <div className="tl__ships tl__label">Ships</div>
      </div>

      <div className="tl__track">
        <div className="tl__busy" />
        <div className="tl__head">
          <div className="tl__bracket">
            <span>Every stage busy</span>
          </div>
        </div>
        <div className="tl__quarters">
          {CORES.map((quarter) => (
            <span key={quarter}>Q{quarter + 1}</span>
          ))}
        </div>
        <div className="tl__rows">
          {CORES.map((core) => (
            <div key={core} className="tl__row">
              {STAGES.map((stage, step) => {
                const column = core + step;
                if (column >= QUARTERS) return null;
                return (
                  <span
                    key={stage.label}
                    className={cn("tl__seg", stage.className)}
                    style={{ gridColumnStart: column + 1 }}
                  >
                    <span>{stage.label}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className="tl__ships tl__shipsrow">
          {CORES.map((quarter) => {
            const core = quarter - FULL_FROM;
            if (core < 0) return <span key={quarter} />;
            return (
              <span key={quarter} className="tl__ship">
                <span
                  className="tl__chip tl__chip--live"
                  style={{ animationDelay: `${((quarter + 1) / QUARTERS) * SWEEP_SECONDS}s` }}
                >
                  <Mark name="die" className="size-4" />
                </span>
                <span className="tl__ship-name">Core {core + 1}</span>
              </span>
            );
          })}
        </div>
        <div className="tl__sweep" />
      </div>
    </div>
  );
}

export function Pipeline() {
  const ref = useRef<HTMLElement>(null);
  const loop = useLoop(ref);
  return (
    <figure
      ref={ref}
      className={cn("line__figure", loop.running && "is-running")}
      data-loop
      {...loop.handlers}
    >
      <div className="line__bar">
        <ul className="line__legend">
          {STAGES.map((stage) => (
            <li key={stage.label}>
              <span aria-hidden className={cn("line__key", stage.className)} />
              {stage.label}
            </li>
          ))}
          <li className="line__note">Illustrative timing</li>
        </ul>
        {loop.ready ? (
          <button type="button" className="btn btn--small" onClick={loop.toggle} aria-pressed={loop.held}>
            {loop.held ? "Play" : "Pause"}
          </button>
        ) : null}
      </div>
      <Timeline />
      <figcaption className="line__caption">
        Every stage stays busy, so a new core ships every three months, each better than the last.
        <span className="visually-hidden">
          {" "}
          Diagram, illustrative: seven cores over seven quarters. Each core moves through model,
          design, tape-out and silicon, one quarter per stage, and a new core starts every quarter.
          From the fourth quarter on, all four stages are busy at once and one core ships at the end
          of every quarter.
        </span>
      </figcaption>
    </figure>
  );
}
