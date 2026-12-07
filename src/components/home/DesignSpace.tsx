"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { BalanceChip } from "@/components/silicon/fx/BalanceChip";
import { PauseScope } from "@/components/silicon/fx/PauseScope";

/* The design space: a triangle of power, speed and capacity with a crosshair, and a die beside it that is redrawn
   for the balance the crosshair picks (src/components/silicon/fx/BalanceChip.tsx). The triangle is the control and
   carries the values for assistive technology; the die is decorative. On first view the crosshair makes one short
   tour of the corners, so a reader sees the die answer before they touch it; any input stops the tour. */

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
  { term: "Low power", detail: "Each token costs as little energy as possible. For battery, edge and always-on devices." },
  { term: "Speed", detail: "Each answer comes back as quickly as possible. For real-time and interactive systems." },
  { term: "Capacity", detail: "Each core holds as much model and context as possible. For large models and long context." },
];

/* What the crosshair's position means, in words: the corner it leans to, or balanced when no share passes half. */
export const LEAN = {
  power: "Low power first: battery, edge and always-on devices",
  speed: "Speed first: real-time and interactive answers",
  capacity: "Capacity first: large models and long context",
  balanced: "Balanced: one model, tuned evenly across all three",
} as const;

export type LeanKey = keyof typeof LEAN;

function leanKeyOf(mix: Mix): LeanKey {
  const top = KEYS.reduce((a, b) => (mix[b] > mix[a] ? b : a));
  return mix[top] >= 0.5 ? top : "balanced";
}

/* The tour: where the crosshair goes on first view, and how long each leg and each rest takes. It leans into each
   corner far enough for the die to show that corner's change, then comes home. */
const TOUR: { to: Mix; move: number; rest: number }[] = [
  { to: { power: 0.1, speed: 0.8, capacity: 0.1 }, move: 1100, rest: 900 },
  { to: { power: 0.1, speed: 0.1, capacity: 0.8 }, move: 1200, rest: 900 },
  { to: { power: 0.8, speed: 0.1, capacity: 0.1 }, move: 1200, rest: 900 },
  { to: START, move: 1000, rest: 0 },
];
const TOUR_DELAY = 500;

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

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

function between(a: Mix, b: Mix, t: number): Mix {
  return {
    power: a.power + (b.power - a.power) * t,
    speed: a.speed + (b.speed - a.speed) * t,
    capacity: a.capacity + (b.capacity - a.capacity) * t,
  };
}

/* onLean hears the corner the crosshair leans to whenever it changes (the landing page's free-study request
   carries it). */
export function DesignSpace({ onLean }: { onLean?: (lean: LeanKey) => void } = {}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fillId = `${rawId}-fill`;
  const glowId = `${rawId}-glow`;
  const clipId = `${rawId}-clip`;
  const hintId = `${rawId}-hint`;
  const [mix, setMix] = useState<Mix>(START);
  const figureRef = useRef<HTMLElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const tapRef = useRef(false);
  /* Set by the first input from the reader. It stops the tour for good. */
  const touched = useRef(false);

  const point = toPoint(mix);
  const shown = percentages(mix);

  useEffect(() => {
    const stage = figureRef.current?.querySelector(".balance__stage");
    if (!stage || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let timer = 0;

    const run = () => {
      let leg = 0;
      let from = START;
      let began = performance.now();
      const step = (now: number) => {
        frame = 0;
        if (touched.current) return;
        const { to, move, rest } = TOUR[leg];
        const t = Math.min(1, (now - began) / move);
        setMix(between(from, to, ease(t)));
        if (t >= 1 && now - began >= move + rest) {
          leg += 1;
          if (leg >= TOUR.length) return;
          from = to;
          began = now;
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) run();
        }, TOUR_DELAY);
      },
      { threshold: 0.5 },
    );
    observer.observe(stage);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const reported = leanKeyOf(mix);
  useEffect(() => {
    onLean?.(reported);
  }, [reported, onLean]);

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
    touched.current = true;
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
    touched.current = true;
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
    touched.current = true;
    setMix((current) => {
      const from = toPoint(current);
      return mixAt({ x: from.x + dx, y: from.y + dy });
    });
  }

  const lean = LEAN[reported];
  const valueText = `${lean}. Low power ${shown.power}%, speed ${shown.speed}%, capacity ${shown.capacity}%`;

  return (
    <figure ref={figureRef} id="design-space" className="plate balance">
      <div className="plate__frame">
        <p className="plate__title">Pick your balance. We build the core for it.</p>
        <p className="plate__sub">
          A core has a fixed budget of silicon and energy. Spend it on memory and it holds more of the model; on
          wider, faster logic and it answers sooner; on keeping data still and every token costs less. Move the
          crosshair and the die is redrawn for the balance you pick.
        </p>

        <PauseScope className="balance__stage">
          <BalanceChip power={mix.power} speed={mix.speed} capacity={mix.capacity} className="balance__chip" />

          <div className="balance__control">
            <div className="balance__triangle" style={{ aspectRatio: `${W} / ${H}` }}>
              <div
                role="slider"
                tabIndex={0}
                aria-label="Balance of low power, speed and capacity"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={shown.power}
                aria-valuetext={valueText}
                aria-describedby={hintId}
                className="balance__slider"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onClick={onClick}
                onKeyDown={onKeyDown}
              >
                <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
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
                  className="balance__handle"
                  style={{ left: percentOf(point.x, W), top: percentOf(point.y, H) }}
                >
                  <span className="balance__halo si-breathe" />
                  <svg viewBox="0 0 44 44" fill="none">
                    <path d="M22 1v12M22 31v12M1 22h12M31 22h12" stroke="#0d3a2d" strokeWidth="1.5" />
                    <rect x="15.5" y="15.5" width="13" height="13" fill="#ffffff" stroke="#0d3a2d" strokeWidth="1.5" />
                    <rect x="19" y="19" width="6" height="6" fill="#00BE75" />
                  </svg>
                  <span className="balance__ring" />
                </span>
              </div>

              <span aria-hidden className="balance__corner balance__corner--power">
                Low power
              </span>
              <span aria-hidden className="balance__corner balance__corner--speed">
                Speed
              </span>
              <span aria-hidden className="balance__corner balance__corner--capacity">
                Capacity
              </span>
              <span aria-hidden className="balance__name">
                The design space
              </span>
            </div>

            <p aria-hidden className="balance__lean">
              {lean}
            </p>
            <p id={hintId} className="balance__hint">
              <span className="balance__hint-fine">Drag the crosshair, or use the arrow keys.</span>
              <span className="balance__hint-touch">Drag the crosshair, or tap the triangle.</span>
            </p>
          </div>
        </PauseScope>

        <dl className="balance__legend">
          {BALANCE.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{item.detail}</dd>
            </div>
          ))}
        </dl>

      </div>
    </figure>
  );
}
