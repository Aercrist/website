"use client";

import { memo, useEffect, useId, useRef, useState, type RefObject, type SVGProps } from "react";
import { Ticks } from "@/components/silicon/fx/chrome";
import { useMotionEnabled } from "@/components/silicon/fx/useMotionEnabled";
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
const CORE_MIN = 19;
const MOAT = 2;
const CHANNEL = 8;
const TILE_GAP = 4;
const ENTRY = CORE_MAX + MOAT + CHANNEL / 2;
const GLOW_R = 74;
const AURA = 7; // the gap between the core and the crisp ring that breathes around it near Power

const HOT: Rgb = [0, 190, 117];
const ICE: Rgb = [92, 232, 206]; // the calm cyan-green of a core tuned for power
const DEEP: Rgb = [0, 150, 128]; // the core's fill at the Power corner, deep so its crisp edge stands out
const SPARK: Rgb = [214, 255, 236];
const MINT: Rgb = [150, 240, 215];
const LINE: Rgb = [105, 205, 194]; // the board's teal linework
const BODY: Rgb = [7, 22, 16];
const LIME: Rgb = [120, 255, 190]; // the bright green that marks a part that just changed

/* Pulses are dashes moved along their trace with stroke-dashoffset: a white head, a bright
   tail in a soft halo, and a faint trail behind. Speed stretches all three, so near the Speed
   corner each pulse streaks past like a long exposure and leaves its trace lit behind it. */
const HEAD = 3;
const GAP = 1200;
const SLOTS_PER_TRACE = 4;
const EASE_SECONDS = 0.12;

/* Pulse travel, in viewBox units per second, and launches per second on each lit trace. Both
   grow exponentially with speed weight, so the middle of the triangle stays calm and the last
   stretch to the Speed corner turns into a rush. */
const PACE: [number, number] = [32, 2300];
const RATE: [number, number] = [0.18, 10];

/* Past WARP_FROM speed weight, streaks race out along the fan traces from the die, as in a jump
   to hyperspace, and they reach full strength at the Speed corner. Each step toward Speed also
   sends a brief rush through them and brightens the die, more strongly the nearer the corner
   it is. */
const WARP_FROM = 0.35;
const RUSH_FROM = 0.2;
const RUSH_RISE_SECONDS = 0.08;
const RUSH_FALL_SECONDS = 0.6;

/* A streak's dashes repeat every STREAK_GAP along its fan trace, and TRACES_PER_SET traces run
   in step. Streaks run at a share of the pulses' pace, slow enough to follow one out to the
   edge, and a rush speeds them up. */
const STREAK_GAP = 150;
const TRACES_PER_SET = 4;
const STREAK_PACE = 0.33;
const RUSH_PACE = 2;

/* A change flashes the part it touches: a burst that rises fast and settles in about 0.4 s.
   Memory blocks pop in past full size and shrink out. Without motion, a still green outline
   marks each change instead, for about as long as the caption stays up. */
const RISE_SECONDS = 0.07;
const FALL_SECONDS = 0.33;
const RING_SECONDS = 0.45;
const POP_IN_MS = 420;
const POP_OUT_MS = 300;
const MARK_MS = 1400;

/* Power and speed flash when they move by a step: a small one after a calm spell, a bigger
   one while a flash is still fading, so a slow drag pulses and a fast one stays lit. */
const FIRST_STEP = 0.015;
const NEXT_STEP = 0.05;
const CALM_MS = 450;

/* The caption waits for a pause in the drag, or at most NOTE_MAX_WAIT_MS while it goes on,
   so its words don't flicker. It holds after the last change, then fades out. */
const NOTE_WAIT_MS = 180;
const NOTE_MAX_WAIT_MS = 450;
const NOTE_FADE_IN_MS = 200;
const NOTE_HOLD_MS = 1200;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/* From a to b on a log scale, so each step of t multiplies the value by the same amount. */
function grow([a, b]: [number, number], t: number) {
  return a * (b / a) ** t;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

/* Rounds a share to one of 24 levels. The colours and lengths that follow it then change in
   steps too small to see, and the elements that carry them are rewritten only when a drag
   crosses a step, not on every frame. */
function stepped(t: number) {
  return Math.round(t * 24) / 24;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function css([r, g, b]: Rgb) {
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

function rgba([r, g, b]: Rgb, alpha: number) {
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${alpha.toFixed(3)})`;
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

/* Signal traces. They rank ahead of the fan traces, so all of them stay lit and busy at every
   weight. Four run straight into or out of the core. Four cross the die in the channel ring around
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

/* The fan traces in the order they light up, cut into sets that carry streaks together. Each
   set draws its streaks as one path per layer, so it costs a few writes a frame, not a few per
   trace. Consecutive ranks fall on different sides of the die, so a set's streaks are never
   neighbours. A set is only as lit as its last trace. */
function streakSets() {
  const byRank = FAN_PATHS.map((d, index) => ({ d, rank: fanRank(index) })).sort((a, b) => a.rank - b.rank);
  return Array.from({ length: byRank.length / TRACES_PER_SET }, (_, set) => {
    const fans = byRank.slice(set * TRACES_PER_SET, (set + 1) * TRACES_PER_SET);
    return { d: fans.map((fan) => fan.d).join(""), rank: fans[fans.length - 1].rank };
  });
}

const STREAK_SETS = streakSets();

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

/* Memory slots around the core, in the order they appear, two at a time on opposite sides.
   The first eight fill the sides, the first four as a pinwheel. The last sixteen tile the
   corners, nearest the core first. A "band" span runs from the channel ring around the core
   out to the edge of the floorplan, so the blocks deepen into the room a shrinking core
   leaves; a corner splits it into a "near" and a "far" tile. A "side" span runs from the
   centre channel to the edge of the core's ring. */
type Span = "band" | "near" | "far" | "side";
type Slot = { sx: 1 | -1; sy: 1 | -1; x: Span; y: Span };

const CORNERS: Pick<Slot, "sx" | "sy">[] = [
  { sx: -1, sy: -1 },
  { sx: 1, sy: 1 },
  { sx: 1, sy: -1 },
  { sx: -1, sy: 1 },
];
const TILES: Pick<Slot, "x" | "y">[] = [
  { x: "near", y: "near" },
  { x: "far", y: "near" },
  { x: "near", y: "far" },
  { x: "far", y: "far" },
];
const SLOTS: Slot[] = [
  { sx: -1, sy: -1, x: "band", y: "side" },
  { sx: 1, sy: 1, x: "band", y: "side" },
  { sx: 1, sy: -1, x: "side", y: "band" },
  { sx: -1, sy: 1, x: "side", y: "band" },
  { sx: 1, sy: -1, x: "band", y: "side" },
  { sx: -1, sy: 1, x: "band", y: "side" },
  { sx: 1, sy: 1, x: "side", y: "band" },
  { sx: -1, sy: -1, x: "side", y: "band" },
  ...TILES.flatMap((tile) => CORNERS.map((corner) => ({ ...corner, ...tile }))),
];

function spanOf(kind: Span, core: number): [number, number] {
  const inner = core + MOAT;
  if (kind === "side") return [CHANNEL / 2, inner];
  const start = inner + CHANNEL;
  const middle = (start + FLOOR) / 2;
  if (kind === "near") return [start, middle - TILE_GAP / 2];
  if (kind === "far") return [middle + TILE_GAP / 2, FLOOR];
  return [start, FLOOR];
}

/* Memory comes in pairs: one pair with no weight on capacity, every slot at full weight. A
   count holds until the weight is well past halfway to the next one, so a hand resting on
   the boundary doesn't make a pair blink in and out. */
function blockCount(capacity: number, current?: number) {
  const pairs = lerp(1, SLOTS.length / 2, capacity);
  if (current !== undefined && Math.abs(pairs - current / 2) < 0.62) return current;
  return Math.round(pairs) * 2;
}

/* Everything the illustration shows, from the mix. Each value moves continuously with the
   weights; the memory blocks are counted apart, by blockCount. Toward Power the board turns
   cool and crisp, the glow settles into a steady breath, the pulses run evenly and the energy
   gauge drains to a sliver, while every signal trace stays lit and busy. */
function lookOf({ power, speed, capacity }: Weights) {
  const warp = stepped(smooth(clamp01((speed - WARP_FROM) / (1 - WARP_FROM))));
  const tail = 6 + 40 * speed + 50 * warp + 10 * power;
  const pace = grow(PACE, speed) + 100 * power;
  return {
    power,
    speed,
    warp,
    rush: smooth(clamp01((speed - RUSH_FROM) / (1 - RUSH_FROM))), // strength of a rush toward Speed
    crisp: stepped(smooth(power)), // how cool and crisp the linework is
    lit: lerp(TRACE_TOTAL, SIGNAL_COUNT + 16, power), // traces lit, counted in rank order
    glow: lerp(1, 0.8, power),
    swing: lerp(0.32, 0.24, power), // depth of each breath
    breath: lerp(1.4, 3.2, power), // seconds per breath
    reach: lerp(1.4, 1.05, power), // glow radius, as a share of GLOW_R
    pace,
    stream: STREAK_PACE * pace, // how fast streaks run out along the fan traces
    rate: grow(RATE, speed) + 0.8 * power,
    steady: power, // how evenly pulses are spaced; at the Power corner they run like clockwork
    head: HEAD + 12 * warp,
    halo: 6 + 12 * speed + 28 * warp + 6 * power, // the soft glow round the front of a pulse
    tail,
    trail: tail + 180 * warp,
    streak: 16 + 74 * warp, // a streak's length on a fan trace, trail and all
    energy: lerp(0.94, 0.06, power), // the gauge's fill
    core: lerp(CORE_MAX, CORE_MIN, capacity),
  };
}

type Look = ReturnType<typeof lookOf>;

function litness(rank: number, look: Look) {
  return clamp01(look.lit - rank);
}

function signalOpacity(rank: number, look: Look) {
  return lerp(0.12, 0.7 + 0.15 * Math.max(look.crisp, look.warp), litness(rank, look)).toFixed(3);
}

/* Unlit fan traces stay visible as fine lines near Power, so the board looks clean, not dark. */
function fanOpacity(index: number, look: Look) {
  return lerp(lerp(0.07, 0.15, look.crisp), 0.42 + 0.14 * look.warp, litness(fanRank(index), look)).toFixed(3);
}

/* A set of fan traces carries streaks only while it is lit, and more sets join in, in the order
   they light up, as the warp builds. */
function streakOpacity(set: number, look: Look, level: number) {
  return litness(STREAK_SETS[set].rank, look) * clamp01(2 * level - set / STREAK_SETS.length);
}

/* How far along its fan traces a set's streaks have run at the start, scattered by a fixed step
   so the server and the browser agree and the sets leave the die at different times. */
function streakStart(set: number) {
  return ((0.3 + set * 0.618) % 1) * STREAK_GAP;
}

function hueOf(look: Look) {
  return mix(HOT, ICE, look.power);
}

function centreOf(look: Look) {
  return mix(mix(SPARK, HOT, 0.3), mix(SPARK, ICE, 0.4), look.power);
}

function energyColour(look: Look) {
  return css(mix(HOT, ICE, look.crisp));
}

/* The board's linework: soft teal, turning crisp cyan-green toward Power, with the signal
   traces brighter toward Speed. */
function boardLook(look: Look) {
  return {
    line: css(mix(LINE, ICE, look.crisp)),
    edge: lerp(0.62, 0.92, look.crisp).toFixed(3),
    bracket: lerp(0.45, 0.85, look.crisp).toFixed(3),
    blockEdge: lerp(0.55, 0.9, look.crisp).toFixed(3),
    signal: css(mix(mix(LINE, MINT, 0.6 * look.warp), ICE, look.crisp)),
  };
}

/* What every pulse's layers share at the moment, as attribute values. Near Power the halos
   thin out and the pulses read as crisp sparks; a speed flash fattens them for a moment. */
function pulseLook(look: Look, burst: number) {
  const dash = (length: number) => `${length.toFixed(1)} ${GAP}`;
  return {
    trail: { "stroke-dasharray": dash(look.trail), stroke: rgba(mix(MINT, SPARK, 0.4 * look.warp), 0.2 + 0.45 * look.warp) },
    halo: {
      "stroke-dasharray": dash(look.halo),
      stroke: rgba(mix(HOT, ICE, look.crisp), lerp(0.24, 0.12, look.crisp) + 0.12 * look.warp),
      "stroke-width": (7 + 8 * burst).toFixed(2),
    },
    tail: {
      "stroke-dasharray": dash(look.tail),
      stroke: rgba(mix(MINT, ICE, look.crisp), 0.5 + 0.35 * look.warp),
      "stroke-width": lerp(3, 2.2, look.warp).toFixed(2),
    },
    head: { "stroke-dasharray": dash(look.head), "stroke-width": (1.8 + 1.2 * burst + 0.6 * look.warp).toFixed(2) },
  };
}

type PulseLook = ReturnType<typeof pulseLook>;
type Layer = keyof PulseLook;
const LAYERS: Layer[] = ["trail", "halo", "tail", "head"];

type StreakLayer = Exclude<Layer, "halo">;
const STREAK_LAYERS: StreakLayer[] = ["trail", "tail", "head"];

/* What every streak's layers share at the moment: a fine trail, a bright tail and a white tip,
   longer and brighter toward Speed, each dash ending at the tip. */
function streakLook(look: Look) {
  const length: Record<StreakLayer, number> = {
    trail: look.streak,
    tail: 0.4 * look.streak,
    head: 2 + 0.1 * look.streak,
  };
  const dash = (layer: StreakLayer) => `${length[layer].toFixed(1)} ${(STREAK_GAP - length[layer]).toFixed(1)}`;
  const attrs: Record<StreakLayer, Record<string, string>> = {
    trail: { "stroke-dasharray": dash("trail"), stroke: rgba(MINT, 0.4 + 0.35 * look.warp) },
    tail: { "stroke-dasharray": dash("tail"), stroke: rgba(mix(MINT, SPARK, look.warp), 0.65 + 0.3 * look.warp) },
    head: { "stroke-dasharray": dash("head") },
  };
  return { length, attrs };
}

function scaleOf(look: Look, swell = 1) {
  return `translate(${CX} ${CY}) scale(${((look.core / CORE_MAX) * swell).toFixed(4)})`;
}

/* A block's rectangle, scaled about its centre while it pops in or out. */
function blockRect(index: number, look: Look, scale = 1) {
  const slot = SLOTS[index];
  const [x1, x2] = spanOf(slot.x, look.core);
  const [y1, y2] = spanOf(slot.y, look.core);
  const w = (x2 - x1) * scale;
  const h = (y2 - y1) * scale;
  return {
    x: (CX + (slot.sx * (x1 + x2)) / 2 - w / 2).toFixed(2),
    y: (CY + (slot.sy * (y1 + y2)) / 2 - h / 2).toFixed(2),
    width: w.toFixed(2),
    height: h.toFixed(2),
  };
}

/* The outline around the core that a power change lights. */
function rimRect(look: Look, half: number) {
  return {
    x: (CX - half).toFixed(2),
    y: (CY - half).toFixed(2),
    width: (half * 2).toFixed(2),
    height: (half * 2).toFixed(2),
  };
}

/* The glow's size follows power only, so a smaller core at high capacity keeps the same glow. */
function glowRadius(look: Look) {
  return GLOW_R * look.reach;
}

/* Breathing changes colour and opacity only, so a frame never needs layout. Wave runs from -1 to 1. */
function glowOf(look: Look, wave: number) {
  const heat = look.glow * (1 + look.swing * wave);
  return {
    opacity: clamp01(0.9 * heat),
    body: mix(BODY, mix(HOT, DEEP, look.power), 0.16 + 0.42 * heat),
  };
}

/* The crisp ring around the core breathes with the glow, and only shows toward Power. */
function auraOpacity(look: Look, wave: number) {
  return (look.crisp * (0.5 + 0.3 * wave)).toFixed(3);
}

/* A still frame of pulses: one per lit trace when calm, two when fast or tuned for power, each
   head partway along its trace with its tail behind it. Used for reduced motion, for the first
   paint, and to seed the animation. */
function restingPulses(rank: number, length: number, look: Look) {
  const lit = litness(rank, look);
  const busy = Math.max(look.speed, look.power);
  return Array.from({ length: SLOTS_PER_TRACE }, (_, slot) => {
    const share = clamp01(1 + busy - slot);
    const along = (0.17 + rank * 0.41 + slot * 0.5) % 1;
    return { at: length * (0.3 + 0.62 * along), weight: lit * share };
  });
}

/* Overshoots to about 1.2 before it settles at 1. */
function popCurve(t: number) {
  const u = t - 1;
  return 1 + 3.6 * u ** 3 + 2.6 * u ** 2;
}

/* A memory block on screen: whether it is in, when it last came or went, and how it looked
   then, so a pop that reverses halfway starts from where the last one left off. */
type Block = { on: boolean; at: number; from: { scale: number; opacity: number } };

function blockState(block: Block, now: number) {
  const ms = now - block.at;
  if (block.on) {
    if (ms >= POP_IN_MS) return { scale: 1, opacity: 1, glow: 0 };
    const t = ms / POP_IN_MS;
    return {
      scale: lerp(block.from.scale, 1, popCurve(t)),
      opacity: lerp(block.from.opacity, 1, clamp01(t / 0.25)),
      glow: t < 0.18 ? t / 0.18 : ((1 - t) / 0.82) ** 1.5,
    };
  }
  if (ms >= POP_OUT_MS) return { scale: 0.4, opacity: 0, glow: 0 };
  const t = ms / POP_OUT_MS;
  const fade = (1 - t) ** 2;
  return {
    scale: block.from.scale * (1 - 0.6 * t * t),
    opacity: block.from.opacity * fade,
    glow: 0.6 * block.from.opacity * fade,
  };
}

/* A flash's brightness: it climbs for its rise time after each kick, then falls. Age drives
   the rim outward from the last kick. */
type Burst = { level: number; rise: number; age: number };

function stepBurst(burst: Burst, dt: number, rise = RISE_SECONDS, fall = FALL_SECONDS) {
  burst.age += dt;
  if (burst.rise > 0) {
    burst.rise -= dt;
    burst.level = Math.min(1, burst.level + dt / rise);
  } else {
    burst.level = Math.max(0, burst.level - dt / fall);
  }
}

type Flashy = "power" | "speed";
const FLASHY: Flashy[] = ["power", "speed"];

/* Where the illustration is heading. Flashes counts the changes big enough to flash; rushes
   counts the speed flashes that came from a move toward Speed. */
type Goal = Weights & { blocks: number; flashes: Record<Flashy, number>; rushes: number };

/* What a reader just saw change, biggest first. Memory counts only when blocks come or go. */
function wordsFor(from: Goal, to: Goal) {
  const changes: [number, string][] = [];
  const power = to.power - from.power;
  const speed = to.speed - from.speed;
  if (Math.abs(power) >= FIRST_STEP) changes.push([Math.abs(power), power > 0 ? "Sips power" : "Higher power"]);
  if (Math.abs(speed) >= FIRST_STEP) changes.push([Math.abs(speed), speed > 0 ? "Faster" : "Slower"]);
  if (to.blocks !== from.blocks) {
    changes.push([Math.abs(to.capacity - from.capacity), to.blocks > from.blocks ? "More memory" : "Less memory"]);
  }
  return changes.sort((a, b) => b[0] - a[0]).map(([, words]) => words);
}

type Lane = { charge: number; due: number; at: number[]; live: boolean[] };

type Layered<T extends SVGElement> = { group: SVGGElement; halo: T; line: T };

type Pulse = { group: SVGGElement } & Record<Layer, SVGPathElement>;

type Streak = { group: SVGGElement } & Record<StreakLayer, SVGPathElement>;

type Parts = {
  edge: SVGRectElement;
  brackets: SVGPathElement;
  core: SVGGElement;
  aura: SVGRectElement;
  rim: SVGRectElement;
  stops: SVGStopElement[];
  glow: SVGCircleElement;
  body: SVGRectElement;
  blocks: SVGRectElement[];
  blockFlashes: Layered<SVGRectElement>[];
  signals: SVGPathElement[];
  traceFlashes: Layered<SVGPathElement>[];
  fans: SVGPathElement[];
  pulses: Pulse[][];
  streaks: Streak[];
  bloom: HTMLElement;
  gaugeFill: HTMLElement;
  gaugeFlash: HTMLElement;
  gaugeMark: HTMLElement;
};

function collect(panel: HTMLElement): Parts {
  const all = <T extends Element>(part: string) => Array.from(panel.querySelectorAll<T>(`[data-part="${part}"]`));
  const layered = <T extends SVGElement>(part: string, tag: string) =>
    all<SVGGElement>(part).map((group) => {
      const [halo, line] = Array.from(group.querySelectorAll<T>(tag));
      return { group, halo, line };
    });
  const groups = all<SVGGElement>("pulse");
  return {
    edge: all<SVGRectElement>("edge")[0],
    brackets: all<SVGPathElement>("brackets")[0],
    core: all<SVGGElement>("core")[0],
    aura: all<SVGRectElement>("aura")[0],
    rim: all<SVGRectElement>("rim")[0],
    stops: all<SVGStopElement>("stop"),
    glow: all<SVGCircleElement>("glow")[0],
    body: all<SVGRectElement>("body")[0],
    blocks: all<SVGRectElement>("block"),
    blockFlashes: layered<SVGRectElement>("block-flash", "rect"),
    signals: all<SVGPathElement>("signal"),
    traceFlashes: layered<SVGPathElement>("trace-flash", "path"),
    fans: all<SVGPathElement>("fan"),
    pulses: Array.from({ length: SIGNAL_COUNT }, (_, rank) =>
      groups.slice(rank * SLOTS_PER_TRACE, (rank + 1) * SLOTS_PER_TRACE).map((group) => {
        const [trail, halo, tail, head] = Array.from(group.querySelectorAll<SVGPathElement>("path"));
        return { group, trail, halo, tail, head };
      }),
    ),
    streaks: all<SVGGElement>("streak").map((group) => {
      const [trail, tail, head] = Array.from(group.querySelectorAll<SVGPathElement>("path"));
      return { group, trail, tail, head };
    }),
    bloom: all<HTMLElement>("bloom")[0],
    gaugeFill: all<HTMLElement>("gauge-fill")[0],
    gaugeFlash: all<HTMLElement>("gauge-flash")[0],
    gaugeMark: all<HTMLElement>("gauge-mark")[0],
  };
}

/* Writes an attribute, or with a "style:" prefix a style property, only when its value changes. */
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
    if (name.startsWith("style:")) (el as HTMLElement | SVGElement).style.setProperty(name.slice(6), value);
    else el.setAttribute(name, value);
  };
}

type Write = ReturnType<typeof writer>;

function writeRect(el: Element, rect: Record<"x" | "y" | "width" | "height", string>, write: Write) {
  write(el, "x", rect.x);
  write(el, "y", rect.y);
  write(el, "width", rect.width);
  write(el, "height", rect.height);
}

/* The board and the traces' shapes. Returns the traces' paths, which the pulses take up as
   they run. */
function paintShape(parts: Parts, look: Look, write: Write) {
  const paths = signalRoutes(look.core).map(pathOf);
  const board = boardLook(look);
  write(parts.edge, "stroke", board.line);
  write(parts.edge, "stroke-opacity", board.edge);
  write(parts.brackets, "stroke", board.line);
  write(parts.brackets, "stroke-opacity", board.bracket);
  for (const block of parts.blocks) {
    write(block, "stroke", board.line);
    write(block, "stroke-opacity", board.blockEdge);
  }
  parts.signals.forEach((path, rank) => {
    write(path, "d", paths[rank]);
    write(path, "stroke", board.signal);
    write(path, "stroke-opacity", signalOpacity(rank, look));
    write(parts.traceFlashes[rank].halo, "d", paths[rank]);
    write(parts.traceFlashes[rank].line, "d", paths[rank]);
  });
  parts.fans.forEach((path, index) => {
    write(path, "stroke", board.line);
    write(path, "stroke-opacity", fanOpacity(index, look));
  });
  return paths;
}

/* The glow, the core, its crisp ring and its rim. A power flash swells and brightens them, and
   the rim spreads outward as the flash fades; a rush toward Speed floods the glow with light.
   Without motion, "marked" shows the rim, still. */
function paintCore(
  parts: Parts,
  look: Look,
  wave: number,
  burst: number,
  spread: number,
  rush: number,
  marked: boolean,
  write: Write,
) {
  const hue = hueOf(look);
  const glow = glowOf(look, wave);
  const swell = 1 + 0.14 * burst;
  write(parts.glow, "r", (glowRadius(look) + 30 * burst + 26 * rush).toFixed(2));
  write(parts.glow, "opacity", clamp01(glow.opacity + 0.8 * burst + 0.5 * rush).toFixed(3));
  write(parts.stops[0], "stop-color", css(mix(centreOf(look), SPARK, Math.max(burst, rush))));
  for (const stop of parts.stops.slice(1)) write(stop, "stop-color", css(mix(hue, HOT, burst)));
  write(parts.core, "transform", scaleOf(look, swell));
  write(parts.body, "fill", css(mix(glow.body, HOT, 0.5 * burst)));
  write(parts.body, "stroke", css(mix(hue, LIME, burst)));
  write(parts.body, "stroke-width", (1.3 + 1.2 * burst).toFixed(2));
  write(parts.aura, "opacity", auraOpacity(look, wave));
  writeRect(parts.rim, rimRect(look, look.core * swell + 5 + 12 * spread), write);
  write(parts.rim, "opacity", (marked ? 1 : burst).toFixed(3));
}

/* The gauge drains as power weight rises. A power flash lights its fill; without motion, an
   outline marks it instead. */
function paintGauge(parts: Parts, look: Look, burst: number, marked: boolean, write: Write) {
  write(parts.gaugeFill, "style:transform", `scaleX(${look.energy.toFixed(4)})`);
  write(parts.gaugeFill, "style:background-color", energyColour(look));
  write(parts.gaugeFlash, "style:opacity", burst.toFixed(3));
  write(parts.gaugeMark, "style:opacity", marked ? "1" : "0");
}

/* The warp: streaks that have run a given distance out along the fan traces, and the light a
   rush adds. A rush lights the streaks at least as much as its own strength, even before the
   warp sets in. Each dash's offset is its own length less the distance run, so it ends at the
   tip; hidden sets are left alone. */
function paintWarp(parts: Parts, look: Look, run: number, rush: number, write: Write) {
  const shared = streakLook(look);
  const level = Math.max(look.warp, rush);
  parts.streaks.forEach((streak, set) => {
    const opacity = streakOpacity(set, look, level);
    write(streak.group, "opacity", opacity.toFixed(3));
    if (opacity <= 0) return;
    const at = (run + streakStart(set)) % STREAK_GAP;
    for (const layer of STREAK_LAYERS) {
      for (const [name, value] of Object.entries(shared.attrs[layer])) write(streak[layer], name, value);
      write(streak[layer], "stroke-dashoffset", (shared.length[layer] - at).toFixed(1));
    }
  });
  write(parts.bloom, "style:opacity", (0.6 * rush).toFixed(3));
}

/* A speed flash lights every signal trace, the lit ones brightest. */
function paintTraceFlash(parts: Parts, look: Look, level: number, write: Write) {
  parts.traceFlashes.forEach((flash, rank) => {
    write(flash.group, "opacity", (level * (0.45 + 0.55 * litness(rank, look))).toFixed(3));
  });
}

/* Blocks pop with motion. Without it they appear and vanish at once, and an outline marks
   each one for a moment: solid where a block arrived, dashed where one left. */
function paintBlocks(parts: Parts, look: Look, blocks: Block[], now: number, motion: boolean, write: Write) {
  blocks.forEach((block, index) => {
    const state = motion
      ? blockState(block, now)
      : { scale: 1, opacity: block.on ? 1 : 0, glow: now - block.at < MARK_MS ? 1 : 0 };
    const rect = blockRect(index, look, state.scale);
    writeRect(parts.blocks[index], rect, write);
    write(parts.blocks[index], "opacity", state.opacity.toFixed(3));
    const flash = parts.blockFlashes[index];
    write(flash.group, "opacity", state.glow.toFixed(3));
    if (state.glow <= 0) return;
    writeRect(flash.halo, rect, write);
    writeRect(flash.line, rect, write);
    write(flash.line, "stroke-dasharray", motion || block.on ? "none" : "3 2");
  });
}

/* Writes a pulse only while it shows, so the hidden ones cost nothing. Each layer's dash ends
   at the head, so its offset is its own length less the distance run. Away from Speed the
   trail is no longer than the tail and lies under it, so it is hidden and left alone. */
function paintPulse(pulse: Pulse, d: string, at: number, opacity: number, look: Look, shared: PulseLook, write: Write) {
  write(pulse.group, "opacity", opacity.toFixed(3));
  if (opacity <= 0) return;
  write(pulse.trail, "visibility", look.warp > 0 ? "visible" : "hidden");
  for (const layer of LAYERS) {
    if (layer === "trail" && look.warp <= 0) continue;
    const el = pulse[layer];
    write(el, "d", d);
    for (const [name, value] of Object.entries(shared[layer])) write(el, name, value);
    write(el, "stroke-dashoffset", (look[layer] - at).toFixed(1));
  }
}

/* Runs the illustration until the returned cleanup. With motion, a frame loop eases toward
   the latest weights, breathes the glow, moves the pulses and the warp, and plays the flashes
   while the illustration is on screen. Without motion, each change paints one still frame,
   and a timer clears its outlines. */
function drive(
  panel: HTMLElement,
  target: RefObject<Goal>,
  wake: RefObject<(() => void) | null>,
  motion: boolean,
) {
  const parts = collect(panel);
  const write = writer();
  const start = target.current;
  let shown: Weights = { power: start.power, speed: start.speed, capacity: start.capacity };
  let look = lookOf(shown);
  let lengths = signalRoutes(look.core).map(lengthOf);
  let paths = signalRoutes(look.core).map(pathOf);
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
  let count = start.blocks;
  const blocks: Block[] = SLOTS.map((_, index) => ({
    on: index < count,
    at: -Infinity,
    from: { scale: 1, opacity: 1 },
  }));
  const seen = { ...start.flashes };
  const bursts: Record<Flashy, Burst> = {
    power: { level: 0, rise: 0, age: RING_SECONDS },
    speed: { level: 0, rise: 0, age: RING_SECONDS },
  };
  const marks: Record<Flashy, number> = { power: -Infinity, speed: -Infinity };
  let rushes = start.rushes;
  const rush: Burst = { level: 0, rise: 0, age: 0 };
  let phase = 0;
  let run = 0;
  let last = 0;
  let frame = 0;
  let timer = 0;
  let onScreen = false;

  // The soft halos are part of the motion; a still outline is just the line.
  for (const flash of [...parts.traceFlashes, ...parts.blockFlashes]) write(flash.halo, "opacity", motion ? "1" : "0");

  /* Takes in changes made while the loop was paused off screen, without flashing them. */
  const settle = () => {
    const goal = target.current;
    Object.assign(seen, goal.flashes);
    rushes = goal.rushes;
    count = goal.blocks;
    blocks.forEach((block, index) => {
      block.on = index < count;
      block.at = -Infinity;
    });
  };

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
      if (near) shown = { power: goal.power, speed: goal.speed, capacity: goal.capacity };
    } else {
      shown = { power: goal.power, speed: goal.speed, capacity: goal.capacity };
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
      paths = paintShape(parts, look, write);
    }

    if (goal.blocks !== count) {
      count = goal.blocks;
      blocks.forEach((block, index) => {
        const on = index < count;
        if (block.on === on) return;
        const was = blockState(block, now);
        block.from = { scale: lerp(0.2, was.scale, was.opacity), opacity: was.opacity };
        block.on = on;
        block.at = now;
      });
    }
    for (const key of FLASHY) {
      if (goal.flashes[key] === seen[key]) continue;
      seen[key] = goal.flashes[key];
      if (motion) {
        bursts[key].rise = RISE_SECONDS;
        bursts[key].age = 0;
      } else {
        marks[key] = now;
      }
    }
    if (goal.rushes !== rushes) {
      rushes = goal.rushes;
      if (motion) rush.rise = RUSH_RISE_SECONDS;
    }

    /* Without motion every part holds still: the streaks and the pulses' long trails are drawn
       once, where a frame of the motion would catch them. */
    if (!motion) {
      const powerMarked = now - marks.power < MARK_MS;
      paintCore(parts, look, 0, 0, 0, 0, powerMarked, write);
      paintWarp(parts, look, 0, 0, write);
      paintGauge(parts, look, 0, powerMarked, write);
      paintTraceFlash(parts, look, now - marks.speed < MARK_MS ? 1 : 0, write);
      paintBlocks(parts, look, blocks, now, false, write);
      const shared = pulseLook(look, 0);
      lengths.forEach((length, rank) => {
        restingPulses(rank, length, look).forEach((pulse, slot) => {
          paintPulse(parts.pulses[rank][slot], paths[rank], pulse.at, pulse.weight, look, shared, write);
        });
      });
      const ends = [marks.power, marks.speed, ...blocks.map((block) => block.at)]
        .map((at) => at + MARK_MS)
        .filter((end) => end > now);
      window.clearTimeout(timer);
      if (ends.length) timer = window.setTimeout(request, Math.min(...ends) - now + 20);
      return;
    }

    for (const key of FLASHY) stepBurst(bursts[key], dt);
    stepBurst(rush, dt, RUSH_RISE_SECONDS, RUSH_FALL_SECONDS);
    const power = smooth(bursts.power.level);
    const speed = smooth(bursts.speed.level);
    const rushing = smooth(rush.level) * look.rush;
    const spread = 1 - (1 - clamp01(bursts.power.age / RING_SECONDS)) ** 2;

    phase = (phase + (dt * Math.PI * 2) / look.breath) % (Math.PI * 2);
    run = (run + dt * look.stream * (1 + RUSH_PACE * rushing)) % STREAK_GAP;
    paintCore(parts, look, Math.sin(phase), power, spread, rushing, false, write);
    paintWarp(parts, look, run, rushing, write);
    paintGauge(parts, look, power, false, write);
    paintTraceFlash(parts, look, speed, write);
    paintBlocks(parts, look, blocks, now, true, write);

    const shared = pulseLook(look, speed);
    lanes.forEach((lane, rank) => {
      const lit = litness(rank, look);
      lane.charge += dt * look.rate * lit;
      if (lane.charge >= lane.due) {
        const free = lane.live.indexOf(false);
        if (free >= 0) {
          lane.live[free] = true;
          lane.at[free] = 0;
          lane.charge = 0;
          lane.due = lerp(0.5 + Math.random(), 1, look.steady);
        }
      }
      lane.at.forEach((at, slot) => {
        if (!lane.live[slot]) {
          paintPulse(parts.pulses[rank][slot], paths[rank], at, 0, look, shared, write);
          return;
        }
        const next = at + dt * look.pace;
        lane.at[slot] = next;
        if (next - look.trail > lengths[rank]) lane.live[slot] = false;
        paintPulse(parts.pulses[rank][slot], paths[rank], next, lane.live[slot] ? lit : 0, look, shared, write);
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
      if (motion) settle();
      request();
    },
    { rootMargin: "100px" },
  );
  observer.observe(panel);
  if (!motion) request();

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    wake.current = null;
  };
}

/* Attribute values as JSX props, for the first paint. */
function propsOf(attrs: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(attrs).map(([name, value]) => [name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()), value]),
  );
}

/* What each pulse layer keeps for good: the trail is fine and the head is white. */
const LAYER_BASE: Record<Layer, SVGProps<SVGPathElement>> = {
  trail: { strokeWidth: 1.4 },
  halo: {},
  tail: {},
  head: { stroke: "#f2fff9" },
};

/* What each streak layer keeps for good: finer than a pulse, with a white tip. */
const STREAK_BASE: Record<StreakLayer, SVGProps<SVGPathElement>> = {
  trail: { strokeWidth: 1.2 },
  tail: { strokeWidth: 1.4 },
  head: { stroke: "#f2fff9", strokeWidth: 1.6 },
};

/* The energy gauge: how much energy the core draws, with no numbers. It sits in the corner
   away from the caption, so the two never meet: top left from md up, bottom left on phones,
   where it is a little smaller to stay clear of the die. */
function Gauge({ first }: { first: Look }) {
  const lime = css(LIME);
  return (
    <div className="pointer-events-none absolute bottom-[3px] left-4 flex flex-col gap-[3px] bg-si-night/80 px-[3px] py-[2px] md:top-[3px] md:bottom-auto md:left-[18px] md:gap-1 md:px-1 md:py-[3px]">
      <span className="font-mono text-[7px] leading-none tracking-[0.2em] text-si-teal uppercase md:text-[8px]">Energy</span>
      <span className="relative h-1 w-9 border border-si-teal/50 bg-si-night md:h-1.5 md:w-12">
        <span
          data-part="gauge-fill"
          className="absolute inset-0 origin-left will-change-transform"
          style={{ transform: `scaleX(${first.energy.toFixed(4)})`, backgroundColor: energyColour(first) }}
        >
          <span data-part="gauge-flash" className="absolute inset-0 opacity-0" style={{ backgroundColor: lime }} />
        </span>
        {[1, 2, 3].map((quarter) => (
          <span key={quarter} className="absolute inset-y-0 w-px bg-si-night/80" style={{ left: `${quarter * 25}%` }} />
        ))}
        <span data-part="gauge-mark" className="absolute -inset-[3px] border opacity-0" style={{ borderColor: lime }} />
      </span>
    </div>
  );
}

/* The drawing, painted from the first weights. Later changes are written straight to the
   elements by drive(), so this never re-renders. It is layered: the board, which changes only
   with the weights and while a block pops; the glow, flashes, streaks, pulses and core, which
   change every frame and sit on their own compositing layer so the board is not repainted with
   them; then the light a rush adds, and the energy gauge. */
const ChipArt = memo(function ChipArt({ first, blocks }: { first: Look; blocks: number }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glowId = `${rawId}-glow`;
  const gridId = `${rawId}-grid`;
  const cellsId = `${rawId}-cells`;

  const hue = hueOf(first);
  const glow = glowOf(first, 0);
  const routes = signalRoutes(first.core);
  const board = boardLook(first);
  const shared = pulseLook(first, 0);
  const streaks = streakLook(first);
  const lime = css(LIME);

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
            stroke={board.line}
            strokeWidth="0.7"
            strokeOpacity={fanOpacity(index, first)}
          />
        ))}

        <rect
          data-part="edge"
          x={CX - DIE}
          y={CY - DIE}
          width={DIE * 2}
          height={DIE * 2}
          fill="#071610"
          stroke={board.line}
          strokeOpacity={board.edge}
          strokeWidth="1.2"
        />
        <rect x={CX - DIE} y={CY - DIE} width={DIE * 2} height={DIE * 2} fill={`url(#${gridId})`} />
        <path
          data-part="brackets"
          d={BRACKETS}
          fill="none"
          stroke={board.line}
          strokeOpacity={board.bracket}
          strokeWidth="1"
        />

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

        {SLOTS.map((slot, index) => (
          <rect
            key={`${slot.sx}${slot.sy}${slot.x}${slot.y}`}
            data-part="block"
            {...blockRect(index, first)}
            opacity={index < blocks ? 1 : 0}
            fill={`url(#${cellsId})`}
            stroke={board.line}
            strokeOpacity={board.blockEdge}
            strokeWidth="0.8"
          />
        ))}

        {routes.map((route, rank) => (
          <path
            key={rank}
            data-part="signal"
            d={pathOf(route)}
            fill="none"
            stroke={board.signal}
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
            <stop data-part="stop" offset="0%" stopColor={css(centreOf(first))} stopOpacity="1" />
            <stop data-part="stop" offset="40%" stopColor={css(hue)} stopOpacity="0.55" />
            <stop data-part="stop" offset="70%" stopColor={css(hue)} stopOpacity="0.16" />
            <stop data-part="stop" offset="100%" stopColor={css(hue)} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle
          data-part="glow"
          cx={CX}
          cy={CY}
          r={glowRadius(first).toFixed(2)}
          opacity={glow.opacity.toFixed(3)}
          fill={`url(#${glowId})`}
        />

        {/* Flash layers: a soft halo and a crisp line, hidden until a change lights them. */}
        {routes.map((route, rank) => (
          <g key={rank} data-part="trace-flash" opacity="0">
            <path d={pathOf(route)} fill="none" stroke="rgba(0,190,117,0.45)" strokeWidth="6" strokeLinecap="round" />
            <path
              d={pathOf(route)}
              fill="none"
              stroke={lime}
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}

        {SLOTS.map((slot, index) => {
          const rect = blockRect(index, first);
          return (
            <g key={`${slot.sx}${slot.sy}${slot.x}${slot.y}`} data-part="block-flash" opacity="0">
              <rect {...rect} fill="rgba(0,190,117,0.24)" stroke="rgba(0,190,117,0.5)" strokeWidth="5" />
              <rect {...rect} fill="none" stroke={lime} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}

        {STREAK_SETS.map(({ d }, set) => (
          <g key={d} data-part="streak" opacity={streakOpacity(set, first, first.warp).toFixed(3)}>
            {STREAK_LAYERS.map((layer) => (
              <path
                key={layer}
                d={d}
                fill="none"
                strokeLinecap="round"
                {...STREAK_BASE[layer]}
                {...propsOf(streaks.attrs[layer])}
                strokeDashoffset={(streaks.length[layer] - streakStart(set)).toFixed(1)}
              />
            ))}
          </g>
        ))}

        {routes.map((route, rank) => {
          const d = pathOf(route);
          return restingPulses(rank, lengthOf(route), first).map((pulse, slot) => (
            <g key={`${rank}-${slot}`} data-part="pulse" opacity={pulse.weight.toFixed(3)}>
              {LAYERS.map((layer) => (
                <path
                  key={layer}
                  d={d}
                  fill="none"
                  strokeLinecap="round"
                  {...LAYER_BASE[layer]}
                  {...propsOf(shared[layer])}
                  visibility={layer === "trail" && first.warp <= 0 ? "hidden" : undefined}
                  strokeDashoffset={(first[layer] - pulse.at).toFixed(1)}
                />
              ))}
            </g>
          ));
        })}

        <g data-part="core" transform={scaleOf(first)}>
          <rect
            data-part="aura"
            x={-CORE_MAX - AURA}
            y={-CORE_MAX - AURA}
            width={(CORE_MAX + AURA) * 2}
            height={(CORE_MAX + AURA) * 2}
            fill="none"
            stroke={css(ICE)}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            opacity={auraOpacity(first, 0)}
          />
          <rect
            data-part="body"
            x={-CORE_MAX}
            y={-CORE_MAX}
            width={CORE_MAX * 2}
            height={CORE_MAX * 2}
            fill={css(glow.body)}
            stroke={css(hue)}
            strokeWidth="1.3"
          />
          <rect x="-13" y="-13" width="26" height="26" fill="none" stroke="rgba(238,253,249,0.72)" strokeWidth="0.9" />
          <path d="M0 -21V21M-21 0H21" fill="none" stroke="rgba(238,253,249,0.45)" strokeWidth="0.6" />
        </g>
        <rect
          data-part="rim"
          {...rimRect(first, first.core + 5)}
          opacity="0"
          fill="none"
          stroke={lime}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />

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

      <div
        data-part="bloom"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(214,255,236,0.5),rgba(0,190,117,0.2)_32%,transparent_62%)] opacity-0 will-change-[opacity]"
      />

      <Gauge first={first} />
    </>
  );
});

/* A live, illustrative die for the design-space triangle. It is decorative: the triangle is
   the control and carries the values for assistive technology. When the weights move, the
   parts that changed flash and a short caption says what changed. */
export function BalanceChip({ power, speed, capacity, className }: Weights & { className?: string }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const motion = useMotionEnabled();
  const [first] = useState(() => ({ look: lookOf({ power, speed, capacity }), blocks: blockCount(capacity) }));
  const target = useRef<Goal>({
    power,
    speed,
    capacity,
    blocks: first.blocks,
    flashes: { power: 0, speed: 0 },
    rushes: 0,
  });
  const wake = useRef<(() => void) | null>(null);
  const flashed = useRef({ power: { at: -Infinity, value: power }, speed: { at: -Infinity, value: speed } });
  const story = useRef<{ from: Goal; waiting: number | null } | null>(null);
  const timers = useRef({ flush: 0, hide: 0 });
  const [note, setNote] = useState<string[]>([]);
  const [noteOn, setNoteOn] = useState(false);

  useEffect(() => {
    const before = target.current;
    if (before.power === power && before.speed === speed && before.capacity === capacity) return;
    const now = performance.now();

    const values = { power, speed };
    const flashes = { ...before.flashes };
    let rushes = before.rushes;
    for (const key of FLASHY) {
      const mark = flashed.current[key];
      const step = now - mark.at > CALM_MS ? FIRST_STEP : NEXT_STEP;
      if (Math.abs(values[key] - mark.value) < step) continue;
      if (key === "speed" && values.speed > mark.value) rushes += 1;
      flashed.current[key] = { at: now, value: values[key] };
      flashes[key] += 1;
    }
    target.current = { power, speed, capacity, blocks: blockCount(capacity, before.blocks), flashes, rushes };
    wake.current?.();

    // The caption tells the whole change since it last went away, not each step of a drag.
    const open = story.current ?? { from: before, waiting: null };
    story.current = open;
    open.waiting ??= now;
    const pending = timers.current;
    window.clearTimeout(pending.flush);
    window.clearTimeout(pending.hide);
    pending.flush = window.setTimeout(
      () => {
        open.waiting = null;
        const words = wordsFor(open.from, target.current);
        if (words.length) setNote(words);
        setNoteOn(words.length > 0);
        pending.hide = window.setTimeout(() => {
          story.current = null;
          setNoteOn(false);
        }, NOTE_FADE_IN_MS + NOTE_HOLD_MS);
      },
      Math.min(NOTE_WAIT_MS, open.waiting + NOTE_MAX_WAIT_MS - now),
    );
  }, [power, speed, capacity]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      window.clearTimeout(pending.flush);
      window.clearTimeout(pending.hide);
    };
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    return drive(panel, target, wake, motion);
  }, [motion]);

  const [lead, ...rest] = note;

  return (
    <div
      ref={panelRef}
      aria-hidden
      className={cn("relative aspect-[16/10] overflow-hidden bg-si-night md:aspect-square", className)}
    >
      <div className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-50" />
      <ChipArt first={first.look} blocks={first.blocks} />
      {/* Sits in the board margin on the edge nearest the triangle, clear of the memory blocks.
          On phones that is the thin margin above the die, so it names only the biggest change;
          from md up it sits under the die and names the others too. */}
      <p
        className={cn(
          "pointer-events-none absolute inset-x-2 top-1 flex justify-center transition-opacity motion-reduce:transition-none md:top-auto md:bottom-2.5",
          noteOn ? "opacity-100 duration-200" : "opacity-0 duration-500",
        )}
      >
        {lead ? (
          <span className="flex flex-col items-center gap-1 border border-si-cta/50 bg-si-night/85 px-2 py-1 text-center font-mono leading-none uppercase shadow-[0_0_18px_rgba(0,190,117,0.35)] md:px-2.5 md:py-1.5">
            <span className="text-[10px] tracking-[0.16em] text-si-cta md:text-[11px] md:tracking-[0.18em]">{lead}</span>
            {rest.length ? (
              <span className="text-[9px] tracking-[0.1em] text-si-teal max-md:hidden">{rest.join(" · ")}</span>
            ) : null}
          </span>
        ) : null}
      </p>
      <Ticks />
    </div>
  );
}
