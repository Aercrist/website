"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/silicon/Mark";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { spotMove } from "@/components/silicon/fx/spot";

function SensorsMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden>
      <rect x="3.5" y="8" width="4" height="8" />
      <rect x="10" y="5" width="4" height="11" />
      <rect x="16.5" y="8" width="4" height="8" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden>
      <rect x="9" y="3" width="6" height="10" />
      <path d="M7 10.5a5 5 0 0 0 10 0M12 15.5V19.5M9.5 19.5h5" />
    </svg>
  );
}

function ThermalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden>
      <path d="M8 17c1.2-1.6 1.2-2.6 0-4.2S6.8 9.6 8 8M12 19c1.2-1.6 1.2-2.8 0-4.6S10.8 10.2 12 8M16 17c1.2-1.6 1.2-2.6 0-4.2S14.8 9.6 16 8" />
    </svg>
  );
}

function LidarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden>
      <path d="M12 13 5.5 6.5M12 13V4M12 13l6.5-6.5" />
      <rect x="6" y="14" width="12" height="5" />
      <path d="M8 14h8" />
    </svg>
  );
}

function NetworkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden>
      <rect x="3" y="4" width="4.5" height="4.5" />
      <rect x="16" y="3" width="4.5" height="4.5" />
      <rect x="9" y="15" width="4.5" height="4.5" />
      <rect x="16.5" y="15.5" width="4.5" height="4.5" />
      <path d="M7.5 6.2H16M6.2 8.5l4 6.5M13.5 17.2h3M18.2 7.5v8" />
    </svg>
  );
}

const NODE = "si-spotlight relative h-full border border-si-hair bg-si-night-3/85 p-3 md:h-auto md:min-h-[4.75rem]";

function SensorsCard() {
  const icons = [
    { label: "Microphone", icon: <MicIcon /> },
    { label: "Thermal", icon: <ThermalIcon /> },
    { label: "LiDAR", icon: <LidarIcon /> },
  ];
  return (
    <div className={`${NODE} flex flex-col justify-center`} onPointerMove={spotMove}>
      <span className="si-spot" aria-hidden />
      <div className="relative z-10 flex items-center gap-2 text-si-teal">
        <SensorsMark />
        <span className="text-sm font-medium text-si-paper">Sensors</span>
      </div>
      <ul className="relative z-10 mt-3 grid grid-cols-3 gap-1">
        {icons.map((item) => (
          <li key={item.label} className="flex flex-col items-center gap-1 text-center text-si-teal">
            {item.icon}
            <span className="text-[10px] leading-tight text-si-mist">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LabelCard({ label, icon }: { label: string; icon: ReactNode }) {
  return (
    <div className={`${NODE} flex items-center`} onPointerMove={spotMove}>
      <span className="si-spot" aria-hidden />
      <div className="relative z-10 flex items-center gap-2 text-si-teal">
        {icon}
        <span className="text-sm font-medium text-si-paper">{label}</span>
      </div>
    </div>
  );
}

function ModuleCard() {
  return (
    <div
      className="si-border-beam si-spotlight relative flex min-h-40 w-full flex-col justify-center bg-si-night-2 p-5 shadow-[0_0_48px_rgba(0,190,117,0.18)]"
      onPointerMove={spotMove}
    >
      <div aria-hidden className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-90" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(0,190,117,0.1),transparent_68%)]"
      />
      <Ticks />
      <Mark name="die" className="pointer-events-none absolute top-2.5 right-2.5 z-10 size-4 text-si-teal" />
      <span className="si-spot" aria-hidden />
      <p className="relative z-10 text-lg font-medium text-si-paper">Onboard AI module</p>
      <p className="relative z-10 mt-1 text-sm text-si-mist">Runs on the device, next to the sensors</p>
    </div>
  );
}

function OutputCard() {
  return (
    <div className="si-spotlight relative flex w-full items-center gap-3 border border-si-hair bg-si-night-3/85 p-4" onPointerMove={spotMove}>
      <span className="si-spot" aria-hidden />
      <Mark name="packet" className="relative z-10 size-5 shrink-0 text-si-teal" />
      <span className="relative z-10 text-sm font-medium text-si-paper">Detections, alerts and actions</span>
    </div>
  );
}

type Beam = { id: string; d: string; delay: string; duration: string };

type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
};

function n(value: number) {
  return Math.round(value * 10) / 10;
}

function boxOf(el: HTMLElement, origin: DOMRect): Box {
  const rect = el.getBoundingClientRect();
  const left = rect.left - origin.left;
  const top = rect.top - origin.top;
  return {
    left,
    right: rect.right - origin.left,
    top,
    bottom: rect.bottom - origin.top,
    width: rect.width,
    height: rect.height,
    cx: left + rect.width / 2,
    cy: top + rect.height / 2,
  };
}

function hCurve(x1: number, y1: number, x2: number, y2: number, index: number) {
  const dx = Math.max(36, (x2 - x1) * 0.58);
  const bow = (index - 1) * 12;
  return `M ${n(x1)} ${n(y1)} C ${n(x1 + dx)} ${n(y1 + bow * 0.25)}, ${n(x2 - dx)} ${n(y2)}, ${n(x2)} ${n(y2)}`;
}

function vCurve(x1: number, y1: number, x2: number, y2: number, index: number) {
  const dy = Math.max(32, (y2 - y1) * 0.58);
  const sway = (index - 1) * 18;
  return `M ${n(x1)} ${n(y1)} C ${n(x1 + sway)} ${n(y1 + dy)}, ${n(x2 - sway * 0.35)} ${n(y2 - dy)}, ${n(x2)} ${n(y2)}`;
}

function measureBeams(
  container: HTMLElement,
  sensors: HTMLElement,
  algorithms: HTMLElement,
  chip: HTMLElement,
  stack: HTMLElement,
  moduleEl: HTMLElement,
  output: HTMLElement,
): Beam[] {
  const origin = container.getBoundingClientRect();
  if (origin.width < 8 || origin.height < 8) return [];
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const mod = boxOf(moduleEl, origin);
  const out = boxOf(output, origin);

  if (!desktop) {
    const group = boxOf(stack, origin);
    const spread = Math.min(22, mod.width * 0.1);
    const starts = [0.2, 0.5, 0.8];
    const beams = starts.map((t, index) => ({
      id: `in-${index}`,
      d: vCurve(group.left + group.width * t, group.bottom, mod.cx + (index - 1) * spread, mod.top, index),
      delay: `${-index * 0.72}s`,
      duration: "3.2s",
    }));
    beams.push({
      id: "out",
      d: vCurve(mod.cx, mod.bottom, out.cx, out.top, 1),
      delay: "-1.15s",
      duration: "2.5s",
    });
    return beams;
  }

  const inputs = [sensors, algorithms, chip];
  const spread = Math.min(22, mod.height * 0.2);
  const beams = inputs.map((el, index) => {
    const card = boxOf(el, origin);
    return {
      id: `in-${index}`,
      d: hCurve(card.right, card.cy, mod.left, mod.cy + (index - 1) * spread, index),
      delay: `${-index * 0.72}s`,
      duration: "3.2s",
    };
  });
  beams.push({
    id: "out",
    d: hCurve(mod.right, mod.cy, out.left, out.cy, 1),
    delay: "-1.15s",
    duration: "2.55s",
  });
  return beams;
}

function sameBeams(a: Beam[], b: Beam[]) {
  if (a.length !== b.length) return false;
  return a.every((beam, index) => beam.d === b[index]?.d && beam.delay === b[index]?.delay);
}

function Diagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sensorsRef = useRef<HTMLDivElement>(null);
  const algorithmsRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const moduleRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const [beams, setBeams] = useState<Beam[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const sensors = sensorsRef.current;
    const algorithms = algorithmsRef.current;
    const chip = chipRef.current;
    const stack = stackRef.current;
    const moduleEl = moduleRef.current;
    const output = outputRef.current;
    if (!container || !sensors || !algorithms || !chip || !stack || !moduleEl || !output) return;

    const update = () => {
      const next = measureBeams(container, sensors, algorithms, chip, stack, moduleEl, output);
      setBeams((current) => (sameBeams(current, next) ? current : next));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    const query = window.matchMedia("(min-width: 768px)");
    query.addEventListener("change", update);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible" aria-hidden>
        {beams.map((beam) => (
          <g key={beam.id}>
            <path d={beam.d} className="si-beam-path" />
            <path
              d={beam.d}
              pathLength={1}
              strokeDasharray="0.18 0.82"
              className="si-beam-comet si-anim"
              style={{ animationDelay: beam.delay, animationDuration: beam.duration }}
            />
          </g>
        ))}
      </svg>
      {beams.map((beam) => (
        <span
          key={`${beam.id}-head`}
          aria-hidden
          className="si-beam-head si-anim"
          style={{
            offsetPath: `path('${beam.d}')`,
            animationDelay: beam.delay,
            animationDuration: beam.duration,
          }}
        />
      ))}
      <div className="relative z-10 flex flex-col gap-20 md:flex-row md:items-center md:gap-14 lg:gap-20">
        <div ref={stackRef} className="grid h-[24rem] grid-rows-3 gap-2.5 md:h-auto md:w-[32%] md:shrink-0 md:grid-rows-none md:gap-3">
          <div ref={sensorsRef} className="min-h-0">
            <SensorsCard />
          </div>
          <div ref={algorithmsRef} className="min-h-0">
            <LabelCard label="Neural network" icon={<NetworkIcon />} />
          </div>
          <div ref={chipRef} className="min-h-0">
            <LabelCard label="Custom chip" icon={<Mark name="die" className="size-5" />} />
          </div>
        </div>
        <div ref={moduleRef} className="min-w-0 md:flex-1">
          <ModuleCard />
        </div>
        <div ref={outputRef} className="min-w-0 md:w-[28%] md:shrink-0">
          <OutputCard />
        </div>
      </div>
    </div>
  );
}

export function ProductVisual() {
  return (
    <section id="product" className="relative scroll-mt-24 overflow-hidden border-t border-si-hair bg-si-night text-si-paper">
      <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
      <Shell className="py-16 md:py-24 lg:py-32">
        <Reveal>
          <Eyebrow index="01" tone="dark">
            What we build
          </Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={h2Class}>Sensors, neural network and chip, designed as one.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
            We design the sensing, the neural network and the chip together, then build them into a
            module that fits your product. That is where the 10 to 1,000 times comes from: the network
            is cut down to what the job needs, and the chip is built to run exactly that network, rather
            than every model a general-purpose processor has to support.
          </p>
        </Reveal>

        <figure className="mt-12">
          <PauseScope>
            <div aria-hidden="true" className="relative border border-si-hair bg-si-night-2/50 p-3 sm:p-5 md:p-6">
              <div aria-hidden className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-80" />
              <Ticks />
              <Diagram />
            </div>
          </PauseScope>
          <figcaption className="sr-only">
            Diagram: sensors such as microphones, thermal cameras and LiDAR, a neural network and a
            custom chip are designed together into one onboard AI module, which outputs detections,
            alerts and actions.
          </figcaption>
        </figure>
      </Shell>
    </section>
  );
}
