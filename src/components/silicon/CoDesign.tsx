"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Mark, type MarkName } from "@/components/silicon/Mark";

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

function ModelCard() {
  const parts: { label: string; icon: MarkName }[] = [
    { label: "Weights", icon: "dots" },
    { label: "Attention", icon: "attention" },
    { label: "Context", icon: "context" },
  ];
  return (
    <div className="codesign__node">
      <p className="codesign__node-title">
        <NetworkIcon />
        Your model
      </p>
      <ul className="codesign__parts">
        {parts.map((item) => (
          <li key={item.label}>
            <Mark name={item.icon} className="size-5" />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LabelCard({ label, detail, icon }: { label: string; detail: string; icon: ReactNode }) {
  return (
    <div className="codesign__node">
      <p className="codesign__node-title">
        {icon}
        {label}
      </p>
      <p className="codesign__node-line">{detail}</p>
    </div>
  );
}

function ModuleCard() {
  return (
    <div className="codesign__core">
      <p className="codesign__node-title codesign__core-title">
        <Mark name="die" className="size-5" />
        Co-designed silicon
      </p>
      <p className="codesign__core-line">The core is shaped around the model, and the model around the core.</p>
    </div>
  );
}

function OutputCard() {
  return (
    <div className="codesign__node">
      <p className="codesign__node-title">
        <Mark name="packet" className="size-5" />
        Your model, in silicon
      </p>
    </div>
  );
}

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
  inputs: HTMLElement[],
  stack: HTMLElement,
  moduleEl: HTMLElement,
  output: HTMLElement,
): string[] {
  const origin = container.getBoundingClientRect();
  if (origin.width < 8 || origin.height < 8) return [];
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const mod = boxOf(moduleEl, origin);
  const out = boxOf(output, origin);

  if (!desktop) {
    const group = boxOf(stack, origin);
    const spread = Math.min(22, mod.width * 0.1);
    const beams = [0.2, 0.5, 0.8].map((t, index) =>
      vCurve(group.left + group.width * t, group.bottom, mod.cx + (index - 1) * spread, mod.top, index),
    );
    beams.push(vCurve(mod.cx, mod.bottom, out.cx, out.top, 1));
    return beams;
  }

  const spread = Math.min(22, mod.height * 0.2);
  const beams = inputs.map((el, index) => {
    const card = boxOf(el, origin);
    return hCurve(card.right, card.cy, mod.left, mod.cy + (index - 1) * spread, index);
  });
  beams.push(hCurve(mod.right, mod.cy, out.left, out.cy, 1));
  return beams;
}

function sameBeams(a: string[], b: string[]) {
  return a.length === b.length && a.every((beam, index) => beam === b[index]);
}

function Diagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const balanceRef = useRef<HTMLDivElement>(null);
  const designRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const moduleRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const [beams, setBeams] = useState<string[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const model = modelRef.current;
    const balance = balanceRef.current;
    const design = designRef.current;
    const stack = stackRef.current;
    const moduleEl = moduleRef.current;
    const output = outputRef.current;
    if (!container || !model || !balance || !design || !stack || !moduleEl || !output) return;

    const update = () => {
      const next = measureBeams(container, [model, balance, design], stack, moduleEl, output);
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
      <svg className="codesign__beams" aria-hidden>
        {beams.map((beam) => (
          <path key={beam} d={beam} className="codesign__beam" />
        ))}
      </svg>
      <div className="relative z-10 flex flex-col gap-16 md:flex-row md:items-center md:gap-16">
        <div ref={stackRef} className="grid gap-3 md:w-[32%] md:shrink-0">
          <div ref={modelRef} className="min-h-0">
            <ModelCard />
          </div>
          <div ref={balanceRef} className="min-h-0">
            <LabelCard
              label="Your balance"
              detail="Power, speed and capacity"
              icon={<Mark name="balance" className="size-5" />}
            />
          </div>
          <div ref={designRef} className="min-h-0">
            <LabelCard
              label="Neuromorphic design"
              detail="Brain-inspired circuits"
              icon={<Mark name="spikes" className="size-5" />}
            />
          </div>
        </div>
        <div ref={moduleRef} className="min-w-0 md:flex-1">
          <ModuleCard />
        </div>
        <div ref={outputRef} className="min-w-0 md:w-[24%] md:shrink-0">
          <OutputCard />
        </div>
      </div>
    </div>
  );
}

export function CoDesignDiagram() {
  return (
    <figure className="codesign__figure diagram" aria-label="Diagram of how a core is co-designed">
      <div aria-hidden="true">
        <Diagram />
      </div>
      <figcaption className="visually-hidden">
        Diagram: your model, with its weights, attention and context, your balance of power, speed and capacity, and a brain-inspired neuromorphic design come together in one co-designed core, which carries your model in silicon.
      </figcaption>
    </figure>
  );
}
