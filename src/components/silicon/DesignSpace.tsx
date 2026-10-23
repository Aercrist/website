"use client";

import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { AdvantageBars } from "@/components/silicon/fx/AdvantageBars";
import { BalanceChip } from "@/components/silicon/fx/BalanceChip";
import { Ticks } from "@/components/silicon/fx/chrome";
import { PauseScope } from "@/components/silicon/fx/PauseScope";

/* Equilateral triangle in viewBox units. Power is the top vertex, Speed bottom-left, Capacity bottom-right. */
const W = 1000;
const H = (W * Math.sqrt(3)) / 2;

type Pt = { x: number; y: number };
type Mix = { power: number; speed: number; capacity: number };

const POWER: Pt = { x: W / 2, y: 0 };
const SPEED: Pt = { x: 0, y: H };
const CAPACITY: Pt = { x: W, y: H };
const OUTLINE = `${POWER.x},${POWER.y} ${CAPACITY.x},${CAPACITY.y} ${SPEED.x},${SPEED.y}`;

const START: Mix = { power: 0.4, speed: 0.3, capacity: 0.3 };

// One arrow press moves two points of the mix. Shift moves ten.
const STEP = 0.02;
const BIG_STEP = 0.1;

const KEYS = ["power", "speed", "capacity"] as const;

const BALANCE = [
  { term: "Power", detail: "Each token costs as little energy as possible." },
  { term: "Speed", detail: "Each answer comes back as quickly as possible." },
  { term: "Capacity", detail: "Each core holds as much context as possible." },
];

function lerp(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function line(a: Pt, b: Pt) {
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

/* Lines of equal share for each vertex, every ten points. */
function grid() {
  const corners: [Pt, Pt, Pt][] = [
    [POWER, SPEED, CAPACITY],
    [SPEED, CAPACITY, POWER],
    [CAPACITY, POWER, SPEED],
  ];
  const parts: string[] = [];
  for (const [vertex, a, b] of corners) {
    for (let i = 1; i < 10; i += 1) {
      parts.push(line(lerp(a, vertex, i / 10), lerp(b, vertex, i / 10)));
    }
  }
  return parts.join("");
}

const GRID = grid();

function toPoint(mix: Mix): Pt {
  return {
    x: mix.power * POWER.x + mix.speed * SPEED.x + mix.capacity * CAPACITY.x,
    y: mix.power * POWER.y + mix.speed * SPEED.y + mix.capacity * CAPACITY.y,
  };
}

function toMix(point: Pt): Mix {
  const power = 1 - point.y / H;
  const speed = 0.5 + (0.5 * point.y) / H - point.x / W;
  return { power, speed, capacity: 1 - power - speed };
}

function nearestOnEdge(point: Pt, a: Pt, b: Pt): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy);
  return lerp(a, b, Math.max(0, Math.min(1, t)));
}

/* Keeps the crosshair inside: a point outside the triangle moves to the nearest point on its edge. */
function mixAt(point: Pt): Mix {
  const mix = toMix(point);
  if (mix.power >= 0 && mix.speed >= 0 && mix.capacity >= 0) return mix;
  let best = point;
  let bestDistance = Infinity;
  for (const [a, b] of [
    [POWER, SPEED],
    [SPEED, CAPACITY],
    [CAPACITY, POWER],
  ]) {
    const candidate = nearestOnEdge(point, a, b);
    const distance = (candidate.x - point.x) ** 2 + (candidate.y - point.y) ** 2;
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  const edge = toMix(best);
  const power = Math.max(0, edge.power);
  const speed = Math.max(0, edge.speed);
  const capacity = Math.max(0, edge.capacity);
  const total = power + speed + capacity;
  return { power: power / total, speed: speed / total, capacity: capacity / total };
}

/* Whole percentages that always add up to 100 (largest remainder). */
function percentages(mix: Mix): Mix {
  const raw = KEYS.map((key) => mix[key] * 100);
  const whole = raw.map(Math.floor);
  let left = 100 - whole.reduce((sum, value) => sum + value, 0);
  const byRemainder = raw
    .map((value, index) => ({ index, rest: value - whole[index] }))
    .sort((a, b) => b.rest - a.rest);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    whole[index] += 1;
    left -= 1;
  }
  return { power: whole[0], speed: whole[1], capacity: whole[2] };
}

function percentOf(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

/* The section's head comes in as children and sits beside the figure with the three terms. */
export function DesignSpace({ children }: { children: ReactNode }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fillId = `${rawId}-fill`;
  const glowId = `${rawId}-glow`;
  const clipId = `${rawId}-clip`;
  const hintId = `${rawId}-hint`;
  const [mix, setMix] = useState<Mix>(START);
  const handleRef = useRef<HTMLSpanElement>(null);
  const tapRef = useRef(false);

  const point = toPoint(mix);
  const shown = percentages(mix);

  function moveTo(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    setMix(
      mixAt({
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H,
      }),
    );
  }

  /* A mouse drags from anywhere in the triangle. A finger or pen drags only from the handle, so
     a swipe across the rest of the triangle still scrolls the page; a tap there moves the
     crosshair once the browser confirms it was a tap (onClick). */
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    tapRef.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    if (event.pointerType !== "mouse" && !handleRef.current?.contains(event.target as Node)) {
      tapRef.current = true;
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event);
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (event.type === "pointercancel") tapRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (!tapRef.current) return;
    tapRef.current = false;
    moveTo(event);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? BIG_STEP : STEP;
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowUp") dy = -step * H;
    else if (event.key === "ArrowDown") dy = step * H;
    else if (event.key === "ArrowLeft") dx = -step * W;
    else if (event.key === "ArrowRight") dx = step * W;
    else return;
    event.preventDefault();
    setMix((current) => {
      const from = toPoint(current);
      return mixAt({ x: from.x + dx, y: from.y + dy });
    });
  }

  const valueText = `Power ${shown.power}%, speed ${shown.speed}%, capacity ${shown.capacity}%`;

  return (
    <div className="cols balance">
      <div className="balance__text">
        {children}
        <dl className="mt-8 grid max-w-[65ch] gap-4 border-t border-si-line pt-6">
          {BALANCE.map((item) => (
            <div key={item.term} className="grid gap-1 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-si-accent sm:pt-0.5">
                {item.term}
              </dt>
              <dd className="text-sm leading-relaxed text-si-muted">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <PauseScope className="balance__panel">
        <figure className="relative border border-si-line bg-white p-4 sm:p-6 md:p-8">
          <Ticks className="text-si-accent/70" />

          {/* Below md the column reorders: hint, triangle, the bars right under it so both stay in
              view while dragging, then a smaller core. From md up this wrapper is a plain block. */}
          <div className="max-md:mx-auto max-md:flex max-md:max-w-[26rem] max-md:flex-col">
            <div className="relative z-10 grid max-md:contents md:grid-cols-2 md:gap-x-6">
              <BalanceChip
                power={mix.power}
                speed={mix.speed}
                capacity={mix.capacity}
                className="max-md:order-5 max-md:mx-auto max-md:mt-6 max-md:w-3/4 md:col-start-1 md:row-start-1"
              />
              <p
                aria-hidden
                className="mt-2 text-xs text-si-muted max-md:order-6 max-md:mx-auto max-md:w-3/4 md:col-start-1 md:row-start-2"
              >
                Illustrative. Not a real core layout.
              </p>
              <AdvantageBars
                power={mix.power}
                speed={mix.speed}
                capacity={mix.capacity}
                className="max-md:order-3 md:col-start-2 md:row-start-1"
              />
              <p className="mt-2 text-xs text-si-muted max-md:order-4 md:col-start-2 md:row-start-2">Illustrative.</p>
            </div>

            <div className="relative z-10 mx-auto mt-16 mb-14 w-full max-w-[34rem] px-1 max-md:order-2">
              <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Balance of power, speed and capacity"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={shown.power}
                  aria-valuetext={valueText}
                  aria-describedby={hintId}
                  className="group absolute inset-0 cursor-crosshair touch-manipulation select-none outline-none [-webkit-tap-highlight-color:transparent]"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  onClick={onClick}
                  onKeyDown={onKeyDown}
                >
                  <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
                    <defs>
                      <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00BE75" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#69CDC2" stopOpacity="0.1" />
                      </linearGradient>
                      <radialGradient id={glowId} gradientUnits="userSpaceOnUse" cx={point.x} cy={point.y} r={W * 0.34}>
                        <stop offset="0%" stopColor="#00BE75" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#00BE75" stopOpacity="0" />
                      </radialGradient>
                      <clipPath id={clipId}>
                        <polygon points={OUTLINE} />
                      </clipPath>
                    </defs>

                    <polygon points={OUTLINE} fill={`url(#${fillId})`} />
                    <g clipPath={`url(#${clipId})`}>
                      <rect width={W} height={H} fill={`url(#${glowId})`} />
                      <path d={GRID} fill="none" stroke="rgba(27,121,95,0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <path
                        d={`${line({ x: 0, y: point.y }, { x: W, y: point.y })}${line({ x: point.x, y: 0 }, { x: point.x, y: H })}`}
                        fill="none"
                        stroke="rgba(13,58,45,0.42)"
                        strokeWidth="1"
                        strokeDasharray="6 6"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                    <polygon
                      points={OUTLINE}
                      fill="none"
                      stroke="#1B795F"
                      strokeWidth="1.5"
                      strokeLinejoin="miter"
                      vectorEffect="non-scaling-stroke"
                    />
                    {[POWER, SPEED, CAPACITY].map((corner) => (
                      <rect key={`${corner.x}-${corner.y}`} x={corner.x - 9} y={corner.y - 9} width="18" height="18" fill="#0d3a2d" />
                    ))}
                  </svg>

                  {/* The handle is the only part of the triangle that holds a touch, so it alone
                      blocks page scrolling. Its glow and focus ring don't widen that area. */}
                  <span
                    ref={handleRef}
                    aria-hidden
                    className="absolute z-10 size-11 -translate-x-1/2 -translate-y-1/2 touch-none"
                    style={{ left: percentOf(point.x, W), top: percentOf(point.y, H) }}
                  >
                    <span className="si-breathe pointer-events-none absolute -inset-4 bg-[radial-gradient(circle,rgba(0,190,117,0.4),transparent_62%)]" />
                    <svg viewBox="0 0 44 44" className="relative size-full" fill="none">
                      <path d="M22 1v12M22 31v12M1 22h12M31 22h12" stroke="#0d3a2d" strokeWidth="1.5" />
                      <rect x="15.5" y="15.5" width="13" height="13" fill="#ffffff" stroke="#0d3a2d" strokeWidth="1.5" />
                      <rect x="19" y="19" width="6" height="6" fill="#00BE75" />
                    </svg>
                    <span className="pointer-events-none absolute -inset-1.5 border-2 border-si-cta opacity-0 group-focus-visible:opacity-100" />
                  </span>
                </div>

                <span
                  aria-hidden
                  className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+1.5rem)] font-mono text-[11px] uppercase tracking-[0.22em] text-si-fg"
                >
                  Power
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-full left-0 mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-si-fg"
                >
                  Speed
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-full right-0 mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-si-fg"
                >
                  Capacity
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-[82%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.22em] text-si-accent sm:text-[11px]"
                >
                  The design space
                </span>
              </div>
            </div>

            <p id={hintId} className="relative z-10 text-center text-xs text-si-muted max-md:order-1">
              Drag the crosshair, or use the arrow keys.
            </p>
          </div>
          <figcaption className="relative z-10 mt-6 border-t border-si-line pt-5 text-lg font-light tracking-[-0.01em] text-balance text-si-fg md:text-xl">
            Pick your balance. We build the core for it.
          </figcaption>
        </figure>
      </PauseScope>
    </div>
  );
}
