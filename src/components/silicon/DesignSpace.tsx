"use client";

import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";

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

const READOUT: { key: (typeof KEYS)[number]; term: string; detail: string }[] = [
  { key: "power", term: "Power", detail: "Each token costs as little energy as possible." },
  { key: "speed", term: "Speed", detail: "Each answer comes back as quickly as possible." },
  { key: "capacity", term: "Capacity", detail: "Each core holds as much context as possible." },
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

/* The section's head comes in as children; the readout beside it follows the crosshair. */
export function DesignSpace({ children }: { children: ReactNode }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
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
        <dl className="readout" aria-live="polite">
          {READOUT.map((item) => (
            <div key={item.key}>
              <dt>{item.term}</dt>
              <dd className="readout__value">{shown[item.key]}%</dd>
              <dd className="readout__line">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <figure className="balance__figure">
        <p id={hintId} className="ds__hint">
          Drag the crosshair, or use the arrow keys.
        </p>
        <div className="ds" style={{ aspectRatio: `${W} / ${H}` }}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Balance of power, speed and capacity"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shown.power}
            aria-valuetext={valueText}
            aria-describedby={hintId}
            className="ds__slider"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onClick={onClick}
            onKeyDown={onKeyDown}
          >
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
              <polygon points={OUTLINE} className="ds__fill" />
              <path d={GRID} className="ds__grid" vectorEffect="non-scaling-stroke" />
              <path
                d={`${line({ x: 0, y: point.y }, { x: W, y: point.y })}${line({ x: point.x, y: 0 }, { x: point.x, y: H })}`}
                className="ds__cross"
                vectorEffect="non-scaling-stroke"
                clipPath="polygon"
              />
              <polygon points={OUTLINE} className="ds__outline" strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
              {[POWER, SPEED, CAPACITY].map((corner) => (
                <rect key={`${corner.x}-${corner.y}`} x={corner.x - 9} y={corner.y - 9} width="18" height="18" className="ds__corner" />
              ))}
            </svg>

            {/* The handle is the only part of the triangle that holds a touch, so it alone
                blocks page scrolling. Its focus ring doesn't widen that area. */}
            <span
              ref={handleRef}
              aria-hidden
              className="ds__handle"
              style={{ left: percentOf(point.x, W), top: percentOf(point.y, H) }}
            >
              <svg viewBox="0 0 44 44" className="size-full" fill="none">
                <path d="M22 1v12M22 31v12M1 22h12M31 22h12" className="ds__handle-line" />
                <rect x="15.5" y="15.5" width="13" height="13" className="ds__handle-box" />
                <rect x="19" y="19" width="6" height="6" className="ds__handle-dot" />
              </svg>
              <span className="ds__ring" />
            </span>
          </div>

          <span aria-hidden className="ds__corner-label" style={{ left: "50%", top: 0, transform: "translate(-50%, calc(-100% - 16px))" }}>
            Power
          </span>
          <span aria-hidden className="ds__corner-label" style={{ left: 0, top: "100%", marginTop: "16px" }}>
            Speed
          </span>
          <span aria-hidden className="ds__corner-label" style={{ right: 0, top: "100%", marginTop: "16px" }}>
            Capacity
          </span>
        </div>
        <figcaption className="ds__caption">
          More of one means less of the others. With a production line, you can shift the balance with each new core.
        </figcaption>
      </figure>
    </div>
  );
}
