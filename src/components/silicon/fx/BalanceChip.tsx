"use client";

import { memo, useEffect, useId, useRef, useState, type RefObject } from "react";
import { Ticks } from "@/components/silicon/fx/chrome";
import { useMotionEnabled } from "@/components/silicon/fx/Reveal";
import { cn } from "@/lib/silicon/cn";

type Weights = { power: number; speed: number; capacity: number };
type Pt = [number, number];
type Rgb = [number, number, number];

/* The viewBox is wider than it is tall. A square panel crops the sides and keeps the die
   centred; a wide panel, on phones, shows more of the board on each side. */
const VIEW_W = 480;
const VIEW_H = 300;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;

/* Half-sizes, measured from the centre of the die. */
const DIE = 105;
const PAD_RING = 95.5;
const JOG = 89.5;
const FLOOR = 86;
const BOARD_PAD = 140;
const CORE_MAX = 30;
const CORE_MIN = 23;
const MOAT = 2;
const CHANNEL = 8;
const ENTRY = CORE_MAX + MOAT + CHANNEL / 2;
const GLOW_R = 74;

const HOT: Rgb = [0, 190, 117];
const COOL: Rgb = [105, 205, 194];
const SPARK: Rgb = [214, 255, 236];
const BODY: Rgb = [7, 22, 16];

/* Pulses are single dashes moved along their trace with stroke-dashoffset. */
const HEAD = 3;
const GAP = 1200;
const SLOTS_PER_TRACE = 4;
const EASE_SECONDS = 0.12;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function css([r, g, b]: Rgb) {
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

function pathOf(route: Pt[]) {
  return route.map(([x, y], i) => `${i ? "L" : "M"}${(CX + x).toFixed(1)} ${(CY + y).toFixed(1)}`).join("");
}

function lengthOf(route: Pt[]) {
  let total = 0;
  for (let i = 1; i < route.length; i += 1) {
    total += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
  }
  return total;
}

/* Signal traces, in the order they light up; the first two stay lit at full power weight.
   Four run straight into or out of the core. Four cross the die in the channel ring around
   the core, so they move inward as the core shrinks. */
function signalRoutes(core: number): Pt[][] {
  const lane = core + MOAT + CHANNEL / 2;
  return [
    [[-BOARD_PAD, 0], [-CORE_MIN, 0]],
    [[CORE_MIN, 0], [BOARD_PAD, 0]],
    [[0, -BOARD_PAD], [0, -CORE_MIN]],
    [[0, CORE_MIN], [0, BOARD_PAD]],
    [[-BOARD_PAD, -ENTRY], [-JOG, -ENTRY], [-JOG, -lane], [JOG, -lane], [JOG, -ENTRY], [BOARD_PAD, -ENTRY]],
    [[BOARD_PAD, ENTRY], [JOG, ENTRY], [JOG, lane], [-JOG, lane], [-JOG, ENTRY], [-BOARD_PAD, ENTRY]],
    [[-ENTRY, BOARD_PAD], [-ENTRY, JOG], [-lane, JOG], [-lane, -JOG], [-ENTRY, -JOG], [-ENTRY, -BOARD_PAD]],
    [[ENTRY, -BOARD_PAD], [ENTRY, -JOG], [lane, -JOG], [lane, JOG], [ENTRY, JOG], [ENTRY, BOARD_PAD]],
  ];
}

const SIGNAL_COUNT = signalRoutes(CORE_MAX).length;

const BOARD_PADS: Pt[] = signalRoutes(CORE_MAX)
  .flatMap((route) => [route[0], route[route.length - 1]])
  .filter(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) === BOARD_PAD);

/* Board traces fanning out from the die pads, turned a quarter each side. */
function fanRoutes(): Pt[][] {
  const along = [-84, -72, -60, -48, -24, -12, 12, 24, 48, 60, 72, 84];
  const routes: Pt[][] = [];
  along.forEach((u, i) => {
    const out = DIE + 7 + ((i * 5) % 4) * 6;
    const shifted = u + Math.sign(u) * (2 + (i % 3) * 3);
    const leg: [number, number][] = [
      [DIE, u],
      [out, u],
      [out, shifted],
    ];
    routes.push([...leg.map(([a, b]): Pt => [-a, b]), [-250, shifted]]);
    routes.push([...leg.map(([a, b]): Pt => [-b, -a]), [-shifted, -160]]);
    routes.push([...leg.map(([a, b]): Pt => [a, -b]), [250, -shifted]]);
    routes.push([...leg.map(([a, b]): Pt => [b, a]), [shifted, 160]]);
  });
  return routes;
}

const FAN_PATHS = fanRoutes().map(pathOf);
const TRACE_TOTAL = SIGNAL_COUNT + FAN_PATHS.length;

/* Fan traces light up in a scattered order, after every signal trace. */
function fanRank(index: number) {
  return SIGNAL_COUNT + ((index * 29) % FAN_PATHS.length);
}

const DIE_PADS: { x: number; y: number; w: number; h: number }[] = [];
for (let u = -84; u <= 84; u += 12) {
  DIE_PADS.push({ x: CX - PAD_RING - 2.25, y: CY + u - 3, w: 4.5, h: 6 });
  DIE_PADS.push({ x: CX + PAD_RING - 2.25, y: CY + u - 3, w: 4.5, h: 6 });
  DIE_PADS.push({ x: CX + u - 3, y: CY - PAD_RING - 2.25, w: 6, h: 4.5 });
  DIE_PADS.push({ x: CX + u - 3, y: CY + PAD_RING - 2.25, w: 6, h: 4.5 });
}

const BRACKET_NEAR = DIE + 6;
const BRACKET_FAR = DIE + 14;
const BRACKETS = [
  [[-BRACKET_FAR, -BRACKET_NEAR], [-BRACKET_NEAR, -BRACKET_NEAR], [-BRACKET_NEAR, -BRACKET_FAR]],
  [[BRACKET_NEAR, -BRACKET_FAR], [BRACKET_NEAR, -BRACKET_NEAR], [BRACKET_FAR, -BRACKET_NEAR]],
  [[BRACKET_FAR, BRACKET_NEAR], [BRACKET_NEAR, BRACKET_NEAR], [BRACKET_NEAR, BRACKET_FAR]],
  [[-BRACKET_NEAR, BRACKET_FAR], [-BRACKET_NEAR, BRACKET_NEAR], [-BRACKET_FAR, BRACKET_NEAR]],
]
  .map((corner) => pathOf(corner as Pt[]))
  .join("");

/* Memory slots around the core, in the order they appear. Each pair sits on opposite sides,
   so four make a pinwheel, eight fill every side, and the corners come last. A "band" span
   runs from the channel ring around the core out to the edge of the floorplan, so the slots
   deepen into the room a shrinking core leaves. A "side" span runs from the centre channel
   to the edge of the core's ring. */
type Span = "band" | "side";
const SLOTS: { sx: 1 | -1; sy: 1 | -1; x: Span; y: Span }[] = [
  { sx: -1, sy: -1, x: "band", y: "side" },
  { sx: 1, sy: 1, x: "band", y: "side" },
  { sx: 1, sy: -1, x: "side", y: "band" },
  { sx: -1, sy: 1, x: "side", y: "band" },
  { sx: 1, sy: -1, x: "band", y: "side" },
  { sx: -1, sy: 1, x: "band", y: "side" },
  { sx: 1, sy: 1, x: "side", y: "band" },
  { sx: -1, sy: -1, x: "side", y: "band" },
  { sx: -1, sy: -1, x: "band", y: "band" },
  { sx: 1, sy: 1, x: "band", y: "band" },
  { sx: 1, sy: -1, x: "band", y: "band" },
  { sx: -1, sy: 1, x: "band", y: "band" },
];

function spanOf(kind: Span, core: number): [number, number] {
  const inner = core + MOAT;
  return kind === "band" ? [inner + CHANNEL, FLOOR] : [CHANNEL / 2, inner];
}

/* Everything the chip shows, from the mix. Each value moves continuously with the weights. */
function lookOf({ power, speed, capacity }: Weights) {
  return {
    power,
    speed,
    lit: lerp(TRACE_TOTAL, 2, power), // traces lit, counted in rank order
    glow: lerp(1, 0.36, power),
    swing: lerp(0.32, 0.1, power), // depth of each breath
    breath: lerp(1.4, 5.6, power), // seconds per breath
    pace: lerp(55, 330, speed), // pulse travel, viewBox units per second
    rate: lerp(0.3, 1.8, speed), // new pulses per second on each lit trace
    tail: lerp(9, 30, speed),
    blocks: lerp(2, 12, capacity),
    core: lerp(CORE_MAX, CORE_MIN, capacity),
  };
}

type Look = ReturnType<typeof lookOf>;

function litness(rank: number, look: Look) {
  return clamp01(look.lit - rank);
}

function signalOpacity(rank: number, look: Look) {
  return lerp(0.16, 0.62, litness(rank, look)).toFixed(3);
}

function fanOpacity(index: number, look: Look) {
  return lerp(0.1, 0.36, litness(fanRank(index), look)).toFixed(3);
}

function hueOf(look: Look) {
  return mix(HOT, COOL, look.power);
}

function scaleOf(look: Look) {
  return `translate(${CX} ${CY}) scale(${(look.core / CORE_MAX).toFixed(4)})`;
}

function blockOf(index: number, look: Look) {
  const slot = SLOTS[index];
  const [x1, x2] = spanOf(slot.x, look.core);
  const [y1, y2] = spanOf(slot.y, look.core);
  const shown = clamp01(look.blocks - index);
  const grow = 0.55 + 0.45 * (1 - (1 - shown) ** 3);
  const w = (x2 - x1) * grow;
  const h = (y2 - y1) * grow;
  return {
    x: (CX + (slot.sx * (x1 + x2)) / 2 - w / 2).toFixed(2),
    y: (CY + (slot.sy * (y1 + y2)) / 2 - h / 2).toFixed(2),
    width: w.toFixed(2),
    height: h.toFixed(2),
    opacity: (shown * shown * (3 - 2 * shown)).toFixed(3),
  };
}

/* The glow's size follows power only, so a smaller core at high capacity keeps the same glow. */
function glowRadius(look: Look) {
  return (GLOW_R * lerp(1.12, 0.82, look.power)).toFixed(2);
}

/* Breathing changes colour and opacity only, so a frame never needs layout. Wave runs from -1 to 1. */
function glowOf(look: Look, wave: number) {
  const heat = look.glow * (1 + look.swing * wave);
  return {
    opacity: clamp01(0.9 * heat).toFixed(3),
    body: css(mix(BODY, hueOf(look), 0.16 + 0.42 * heat)),
  };
}

function tailDash(look: Look) {
  return `${look.tail.toFixed(1)} ${GAP}`;
}

/* A still frame of pulses: one per lit trace when slow, two when fast, with longer tails.
   Used for reduced motion, for the first paint, and to seed the animation. */
function restingPulses(rank: number, length: number, look: Look) {
  const lit = litness(rank, look);
  return Array.from({ length: SLOTS_PER_TRACE }, (_, slot) => {
    const share = clamp01(1 + look.speed - slot);
    const along = (0.17 + rank * 0.41 + slot * 0.5) % 1;
    return { at: look.tail + (length - look.tail) * (0.12 + 0.76 * along), weight: lit * share };
  });
}

type Lane = { charge: number; due: number; at: number[]; live: boolean[] };

type Parts = {
  core: SVGGElement;
  stops: SVGStopElement[];
  glow: SVGCircleElement;
  body: SVGRectElement;
  blocks: SVGRectElement[];
  signals: SVGPathElement[];
  fans: SVGPathElement[];
  pulses: { group: SVGGElement; halo: SVGPathElement; tail: SVGPathElement; head: SVGPathElement }[][];
};

function collect(panel: HTMLElement): Parts {
  const all = <T extends Element>(part: string) => Array.from(panel.querySelectorAll<T>(`[data-part="${part}"]`));
  const groups = all<SVGGElement>("pulse");
  return {
    core: all<SVGGElement>("core")[0],
    stops: all<SVGStopElement>("stop"),
    glow: all<SVGCircleElement>("glow")[0],
    body: all<SVGRectElement>("body")[0],
    blocks: all<SVGRectElement>("block"),
    signals: all<SVGPathElement>("signal"),
    fans: all<SVGPathElement>("fan"),
    pulses: Array.from({ length: SIGNAL_COUNT }, (_, rank) =>
      groups.slice(rank * SLOTS_PER_TRACE, (rank + 1) * SLOTS_PER_TRACE).map((group) => {
        const [halo, tail, head] = Array.from(group.querySelectorAll<SVGPathElement>("path"));
        return { group, halo, tail, head };
      }),
    ),
  };
}

/* Writes an attribute only when its value changes. */
function writer() {
  const seen = new Map<Element, Map<string, string>>();
  return (el: Element, name: string, value: string) => {
    let attrs = seen.get(el);
    if (!attrs) {
      attrs = new Map();
      seen.set(el, attrs);
    }
    if (attrs.get(name) === value) return;
    attrs.set(name, value);
    el.setAttribute(name, value);
  };
}

type Write = ReturnType<typeof writer>;

function paintShape(parts: Parts, look: Look, write: Write) {
  const hue = hueOf(look);
  write(parts.core, "transform", scaleOf(look));
  write(parts.glow, "r", glowRadius(look));
  write(parts.stops[0], "stop-color", css(mix(mix(SPARK, HOT, 0.3), COOL, look.power)));
  for (const stop of parts.stops.slice(1)) write(stop, "stop-color", css(hue));
  write(parts.body, "stroke", css(hue));

  parts.blocks.forEach((rect, index) => {
    const block = blockOf(index, look);
    write(rect, "x", block.x);
    write(rect, "y", block.y);
    write(rect, "width", block.width);
    write(rect, "height", block.height);
    write(rect, "opacity", block.opacity);
  });

  const paths = signalRoutes(look.core).map(pathOf);
  const dash = tailDash(look);
  parts.signals.forEach((path, rank) => {
    write(path, "d", paths[rank]);
    write(path, "stroke-opacity", signalOpacity(rank, look));
    for (const pulse of parts.pulses[rank]) {
      for (const layer of [pulse.halo, pulse.tail, pulse.head]) write(layer, "d", paths[rank]);
      write(pulse.halo, "stroke-dasharray", dash);
      write(pulse.tail, "stroke-dasharray", dash);
    }
  });
  parts.fans.forEach((path, index) => write(path, "stroke-opacity", fanOpacity(index, look)));
}

function paintGlow(parts: Parts, look: Look, wave: number, write: Write) {
  const glow = glowOf(look, wave);
  write(parts.glow, "opacity", glow.opacity);
  write(parts.body, "fill", glow.body);
}

function paintPulse(
  pulse: Parts["pulses"][number][number],
  at: number,
  opacity: number,
  look: Look,
  write: Write,
) {
  write(pulse.group, "opacity", opacity.toFixed(3));
  if (opacity <= 0) return;
  const tail = (look.tail - at).toFixed(1);
  write(pulse.halo, "stroke-dashoffset", tail);
  write(pulse.tail, "stroke-dashoffset", tail);
  write(pulse.head, "stroke-dashoffset", (HEAD - at).toFixed(1));
}

/* Runs the chip until the returned cleanup. With motion, a frame loop eases toward the
   latest weights, breathes the glow and moves the pulses while the chip is on screen.
   Without motion, each change of weights paints one still frame. */
function drive(
  panel: HTMLElement,
  target: RefObject<Weights>,
  wake: RefObject<(() => void) | null>,
  motion: boolean,
) {
  const parts = collect(panel);
  const write = writer();
  let shown = { ...target.current };
  let look = lookOf(shown);
  let lengths = signalRoutes(look.core).map(lengthOf);
  let painted: Weights | null = null;
  const lanes: Lane[] = lengths.map((length, rank) => {
    const resting = restingPulses(rank, length, look);
    return {
      charge: 0,
      due: Math.random(),
      at: resting.map((pulse) => pulse.at),
      live: resting.map((pulse) => pulse.weight > 0.5),
    };
  });
  let phase = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;

  const step = (now: number) => {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    const goal = target.current;

    if (motion) {
      const k = 1 - Math.exp(-dt / EASE_SECONDS);
      shown = {
        power: shown.power + (goal.power - shown.power) * k,
        speed: shown.speed + (goal.speed - shown.speed) * k,
        capacity: shown.capacity + (goal.capacity - shown.capacity) * k,
      };
      const near =
        Math.abs(goal.power - shown.power) < 5e-4 &&
        Math.abs(goal.speed - shown.speed) < 5e-4 &&
        Math.abs(goal.capacity - shown.capacity) < 5e-4;
      if (near) shown = { ...goal };
    } else {
      shown = { ...goal };
    }

    look = lookOf(shown);
    if (
      !painted ||
      painted.power !== shown.power ||
      painted.speed !== shown.speed ||
      painted.capacity !== shown.capacity
    ) {
      painted = shown;
      lengths = signalRoutes(look.core).map(lengthOf);
      paintShape(parts, look, write);
    }

    if (!motion) {
      paintGlow(parts, look, 0, write);
      lengths.forEach((length, rank) => {
        restingPulses(rank, length, look).forEach((pulse, slot) => {
          paintPulse(parts.pulses[rank][slot], pulse.at, pulse.weight, look, write);
        });
      });
      return;
    }

    phase = (phase + (dt * Math.PI * 2) / look.breath) % (Math.PI * 2);
    paintGlow(parts, look, Math.sin(phase), write);

    lanes.forEach((lane, rank) => {
      const lit = litness(rank, look);
      lane.charge += dt * look.rate * lit;
      if (lane.charge >= lane.due) {
        const free = lane.live.indexOf(false);
        if (free >= 0) {
          lane.live[free] = true;
          lane.at[free] = 0;
          lane.charge = 0;
          lane.due = 0.5 + Math.random();
        }
      }
      lane.at.forEach((at, slot) => {
        if (!lane.live[slot]) {
          paintPulse(parts.pulses[rank][slot], at, 0, look, write);
          return;
        }
        const next = at + dt * look.pace;
        lane.at[slot] = next;
        if (next - look.tail > lengths[rank]) lane.live[slot] = false;
        paintPulse(parts.pulses[rank][slot], next, lane.live[slot] ? lit : 0, look, write);
      });
    });

    if (onScreen) frame = requestAnimationFrame(step);
  };

  const request = () => {
    if (frame || (motion && !onScreen)) return;
    frame = requestAnimationFrame(step);
  };
  wake.current = request;

  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) return;
      last = 0;
      request();
    },
    { rootMargin: "100px" },
  );
  observer.observe(panel);
  if (!motion) request();

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    wake.current = null;
  };
}

/* The drawing, painted from the first weights. Later changes are written straight to the
   elements by drive(), so this never re-renders. It is two layers: the board, which changes
   only with the weights, and above it the glow, pulses and core, which change every frame
   and sit on their own compositing layer so the board is not repainted with them. */
const ChipArt = memo(function ChipArt({ first }: { first: Look }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glowId = `${rawId}-glow`;
  const gridId = `${rawId}-grid`;
  const cellsId = `${rawId}-cells`;

  const hue = hueOf(first);
  const glow = glowOf(first, 0);
  const routes = signalRoutes(first.core);

  return (
    <>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <pattern id={gridId} x={CX - DIE} y={CY - DIE} width="10.5" height="10.5" patternUnits="userSpaceOnUse">
            <path d="M10.5 0H0V10.5" fill="none" stroke="rgba(105,205,194,0.12)" strokeWidth="0.5" />
          </pattern>
          <pattern id={cellsId} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="rgba(105,205,194,0.05)" />
            <rect x="0.7" y="0.7" width="2.6" height="2.6" fill="rgba(105,205,194,0.2)" />
          </pattern>
        </defs>

        {FAN_PATHS.map((d, index) => (
          <path
            key={d}
            data-part="fan"
            d={d}
            fill="none"
            stroke="rgb(105,205,194)"
            strokeWidth="0.7"
            strokeOpacity={fanOpacity(index, first)}
          />
        ))}

        <rect
          x={CX - DIE}
          y={CY - DIE}
          width={DIE * 2}
          height={DIE * 2}
          fill="#071610"
          stroke="rgba(105,205,194,0.62)"
          strokeWidth="1.2"
        />
        <rect x={CX - DIE} y={CY - DIE} width={DIE * 2} height={DIE * 2} fill={`url(#${gridId})`} />
        <path d={BRACKETS} fill="none" stroke="rgba(105,205,194,0.45)" strokeWidth="1" />

        {DIE_PADS.map((pad) => (
          <rect
            key={`${pad.x}-${pad.y}`}
            x={pad.x}
            y={pad.y}
            width={pad.w}
            height={pad.h}
            fill="#0d3a2d"
            stroke="rgba(105,205,194,0.7)"
            strokeWidth="0.6"
          />
        ))}

        {SLOTS.map((slot, index) => {
          const block = blockOf(index, first);
          return (
            <rect
              key={`${slot.sx}${slot.sy}${slot.x}${slot.y}`}
              data-part="block"
              x={block.x}
              y={block.y}
              width={block.width}
              height={block.height}
              opacity={block.opacity}
              fill={`url(#${cellsId})`}
              stroke="rgba(105,205,194,0.55)"
              strokeWidth="0.8"
            />
          );
        })}

        {routes.map((route, rank) => (
          <path
            key={rank}
            data-part="signal"
            d={pathOf(route)}
            fill="none"
            stroke="rgb(105,205,194)"
            strokeWidth="1.1"
            strokeOpacity={signalOpacity(rank, first)}
          />
        ))}
      </svg>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full will-change-transform"
      >
        <defs>
          <radialGradient id={glowId}>
            <stop data-part="stop" offset="0%" stopColor={css(mix(mix(SPARK, HOT, 0.3), COOL, first.power))} stopOpacity="1" />
            <stop data-part="stop" offset="40%" stopColor={css(hue)} stopOpacity="0.55" />
            <stop data-part="stop" offset="70%" stopColor={css(hue)} stopOpacity="0.16" />
            <stop data-part="stop" offset="100%" stopColor={css(hue)} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle data-part="glow" cx={CX} cy={CY} r={glowRadius(first)} opacity={glow.opacity} fill={`url(#${glowId})`} />

        {routes.map((route, rank) => {
          const d = pathOf(route);
          return restingPulses(rank, lengthOf(route), first).map((pulse, slot) => (
            <g key={`${rank}-${slot}`} data-part="pulse" opacity={pulse.weight.toFixed(3)}>
              <path
                d={d}
                fill="none"
                stroke="rgba(0,190,117,0.24)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={tailDash(first)}
                strokeDashoffset={(first.tail - pulse.at).toFixed(1)}
              />
              <path
                d={d}
                fill="none"
                stroke="rgba(150,240,215,0.5)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={tailDash(first)}
                strokeDashoffset={(first.tail - pulse.at).toFixed(1)}
              />
              <path
                d={d}
                fill="none"
                stroke="#f2fff9"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray={`${HEAD} ${GAP}`}
                strokeDashoffset={(HEAD - pulse.at).toFixed(1)}
              />
            </g>
          ));
        })}

        <g data-part="core" transform={scaleOf(first)}>
          <rect
            data-part="body"
            x={-CORE_MAX}
            y={-CORE_MAX}
            width={CORE_MAX * 2}
            height={CORE_MAX * 2}
            fill={glow.body}
            stroke={css(hue)}
            strokeWidth="1.3"
          />
          <rect x="-13" y="-13" width="26" height="26" fill="none" stroke="rgba(238,253,249,0.72)" strokeWidth="0.9" />
          <path d="M0 -21V21M-21 0H21" fill="none" stroke="rgba(238,253,249,0.45)" strokeWidth="0.6" />
        </g>

        {BOARD_PADS.map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={CX + x - 3.5}
            y={CY + y - 3.5}
            width="7"
            height="7"
            fill="#0d3a2d"
            stroke="rgba(105,205,194,0.85)"
            strokeWidth="0.9"
          />
        ))}
      </svg>
    </>
  );
});

/* A live, illustrative die for the design-space triangle. It is decorative: the triangle is
   the control and carries the values for assistive technology. */
export function BalanceChip({ power, speed, capacity, className }: Weights & { className?: string }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const target = useRef<Weights>({ power, speed, capacity });
  const wake = useRef<(() => void) | null>(null);
  const motion = useMotionEnabled();
  const [first] = useState(() => lookOf({ power, speed, capacity }));

  useEffect(() => {
    target.current = { power, speed, capacity };
    wake.current?.();
  }, [power, speed, capacity]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    return drive(panel, target, wake, motion);
  }, [motion]);

  return (
    <div
      ref={panelRef}
      aria-hidden
      className={cn("relative aspect-[16/10] overflow-hidden bg-si-night sm:aspect-square", className)}
    >
      <div className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-50" />
      <ChipArt first={first} />
      <Ticks />
    </div>
  );
}
