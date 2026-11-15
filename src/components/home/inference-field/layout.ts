import { clearCache, measureNaturalWidth, prepare } from "@chenglou/pretext";
import {
  layoutNextRichInlineLineRange,
  prepareRichInline,
  type RichInlineCursor,
  type RichInlineLineRange,
} from "@chenglou/pretext/rich-inline";
import { ROWS, columnWeights, formatShare, formatWeight, route, tokenId, type Candidates } from "./model";

/* Where every glyph of the inference field sits, measured with pretext so nothing touches the DOM. The field is a
   typographic diagram of one decode step through a core: the KV cache along the top, the layers' expert weights in
   columns, the lanes between them that the token's state moves through, the shared attention tile along the
   bottom, and the next token on the right. Rebuilt on resize; the engine animates what this places. */

/* Faces. Mono for what the machine holds, sans for language; labels are the index's tracked mono caps. */
export const MONO = 0;
export const LABEL = 1;
export const SANS = 2;
export const SMALL = 3;

/* Tones, resolved from the design tokens by the engine. */
export const INK = 0;
export const MUTED = 1;
export const FOCUS = 2;

export type Glyph = {
  text: string;
  x: number; // left edge, CSS px
  y: number; // baseline
  w: number;
  face: number;
  tone: number;
  rest: number; // alpha at rest
  peak: number; // alpha at full energy
  e: number; // energy, 0 to 1; the engine raises it and lets it decay
  glow: boolean;
};

export type Column = {
  x: number;
  weights: number[][];
  cells: Glyph[][];
  label: Glyph | null;
  router: Glyph | null;
  attention: boolean;
  trace: Glyph[]; // dots down to the attention tile, lit when the state visits it
};

/* A token's slot in the KV cache row: wide enough for the word and its id, both centred in it. */
export type Placed = { index: number; x: number; y: number; w: number; idY: number };

export type Scene = {
  width: number;
  height: number;
  wide: boolean;
  narrow: boolean;
  fonts: string[];
  sizes: number[];
  adv: number;
  spacing: number;
  values: number;
  laneWidth: number;
  lanes: number[]; // left edge of each lane; lane i sits before layer i, the last one after the last layer
  rows: number[];
  columns: Column[];
  ambient: Column[];
  state: Glyph[];
  dots: Glyph;
  qk: Glyph;
  scoresY: number;
  tokens: { x: number; width: number; lines: number; y: number[]; idY: number[]; gap: number };
  candidates: { word: Glyph; share: Glyph }[];
  next: { x: number; y: number; width: number; inline: boolean };
  statics: Glyph[];
  fade: number;
};

export type Families = { mono: string; sans: string };

export const SPACING = 1.4;

/* pretext's prepare is the expensive half, so every (text, font, spacing) is measured once. */
const widths = new Map<string, number>();

export function measure(text: string, font: string, letterSpacing = 0) {
  const key = `${font}|${letterSpacing}|${text}`;
  let width = widths.get(key);
  if (width === undefined) {
    width = measureNaturalWidth(prepare(text, font, letterSpacing ? { letterSpacing } : undefined));
    widths.set(key, width);
  }
  return width;
}

/* After a web font finishes loading, widths measured before it are the fallback's. */
export function forgetMeasurements() {
  widths.clear();
  clearCache();
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* Quieter for small weights, a little darker for large ones: the field reads as a faint heat map at rest. */
const restOf = (w: number) => 0.1 + 0.15 * Math.pow(Math.abs(w) / 6, 0.6);

export function buildScene(width: number, height: number, families: Families, candidates: Candidates): Scene {
  const wide = width >= 1024;
  const narrow = width < 640;
  const sizes = [10, 10, wide ? 14 : 13, narrow ? 12 : 13];
  const fonts = [
    `400 ${sizes[MONO]}px ${families.mono}`,
    `400 ${sizes[LABEL]}px ${families.mono}`,
    `300 ${sizes[SANS]}px ${families.sans}`,
    `300 ${sizes[SMALL]}px ${families.sans}`,
  ];
  const adv = measure("0000000000", fonts[MONO]) / 10;
  const charWidth = (text: string) => [...text].length * adv;
  const labelWidth = (text: string) => measure(text, fonts[LABEL], SPACING);

  // Horizontal: [header] lane L01 lane L02 … lane [next token]. Four weights a row, three on a small phone.
  const margin = wide ? Math.max(48, width * 0.08) : narrow ? 16 : Math.max(28, width * 0.05);
  const room = Math.min(width - 2 * margin, 1240);
  const headerWidth = wide ? 18 * adv : 0;
  const outWidth = narrow ? 0 : 20 * adv;
  const laneWidth = (narrow ? 6 : 7) * adv;
  const fit = (values: number) =>
    Math.floor((room - headerWidth - laneWidth - outWidth) / ((values * 5 - 1) * adv + laneWidth));
  const values = narrow && fit(4) < 2 ? 3 : 4;
  const colWidth = (values * 5 - 1) * adv;
  const pitch = colWidth + laneWidth;
  const count = clamp(fit(values), 1, 6);
  const used = headerWidth + laneWidth + count * pitch + outWidth;
  const x0 = Math.round((width - used) / 2);

  // Vertical, on a 15px mono line (14px on phones). The KV cache is one line: when it fills, the oldest tokens
  // slide off the front, as a window over the cache.
  const top = 38;
  const lineHeight = narrow ? 14 : 15;
  const tokenLines = 1;
  const tokenY = [top + 14];
  const idY = tokenY.map((y) => y + 14);
  const labelY = idY[0] + 30;
  const rows = Array.from({ length: ROWS }, (_, r) => labelY + 19 + r * lineHeight);
  const routerY = rows[ROWS - 1] + 20;
  const scoresY = routerY + 24;

  const statics: Glyph[] = [];
  const add = (text: string, x: number, y: number, face: number, tone: number, rest: number, peak: number, glow = false) => {
    const w = face === LABEL ? labelWidth(text) : face === MONO ? charWidth(text) : measure(text, fonts[face]);
    const glyph: Glyph = { text, x, y, w, face, tone, rest, peak, e: 0, glow };
    statics.push(glyph);
    return glyph;
  };
  const label = (text: string, x: number, y: number, rest = 0.5) => add(text, x, y, LABEL, MUTED, rest, 0.9);
  const note = (text: string, x: number, y: number) => add(text, x, y, MONO, MUTED, 0.38, 0.8);

  const lanes: number[] = [];
  const columns: Column[] = [];
  const ambient: Column[] = [];

  const column = (seed: number, x: number, flow: number | null): Column => {
    const weights = columnWeights(seed, values);
    const fade = flow === null ? 0.75 : 1;
    const cells = weights.map((row, r) =>
      row.map((w, c) => add(formatWeight(w), x + c * 5 * adv, rows[r], MONO, INK, restOf(w) * fade, 0.92, true)),
    );
    if (flow === null) return { x, weights, cells, label: null, router: null, attention: false, trace: [] };
    // Every third layer is a full-attention layer; they share one attention tile, so the state goes down to it.
    const attention = flow % 3 === 1;
    const name = `L${String(flow + 1).padStart(2, "0")}${attention ? " ↓" : ""}`;
    const [a, b] = route(-1, flow);
    const laneMid = lanes[flow] + (laneWidth - adv) / 2;
    const trace = attention
      ? [0, 1, 2].map((k) => add("·", laneMid, rows[ROWS - 1] + 11 + k * 8, MONO, FOCUS, 0, 0.75))
      : [];
    return {
      x,
      weights,
      cells,
      label: label(name, x, labelY, 0.42),
      router: add(`› e${a} e${b}`, x, routerY, MONO, MUTED, 0.36, 0.9),
      attention,
      trace,
    };
  };

  let x = x0 + headerWidth;
  for (let i = 0; i < count; i++) {
    lanes.push(x);
    columns.push(column(1000 + i, x + laneWidth, i));
    x += pitch;
  }
  lanes.push(x);
  const outX = x + laneWidth;

  // On wide screens the machine keeps going past the frame: more dies, faded into the paper. Texture only.
  if (wide) {
    for (let ax = x0 - 28 - colWidth, k = 0; ax + colWidth > 0; ax -= pitch, k++) ambient.push(column(7000 + k, ax, null));
    for (let ax = outX + outWidth + 28, k = 0; ax < width; ax += pitch, k++) ambient.push(column(8000 + k, ax, null));
  }

  // Row labels: a header column on wide screens, the lane before the first layer otherwise.
  const lane0 = lanes[0];
  const centreInLane = (w: number) => lane0 + (laneWidth - w) / 2;
  if (wide) {
    label("KV CACHE", x0, tokenY[0]);
    note("in HBM", x0, idY[0]);
    label("LAYER", x0, labelY);
    label("EXPERTS", x0, rows[0]);
    note("4-bit, in SRAM", x0, rows[1]);
    note("beside the", x0, rows[2]);
    note("multipliers", x0, rows[3]);
    label("ROUTER", x0, routerY);
    label("ATTENTION", x0, scoresY);
    note("one shared tile", x0, scoresY + 14);
  } else {
    label("KV", centreInLane(labelWidth("KV")), tokenY[0], 0.45);
  }
  // x, the usual name for the state a layer reads, over the vector itself.
  add("x", centreInLane(adv), labelY, MONO, MUTED, 0.45, 0.9);
  const qk = add("q·k", centreInLane(3 * adv), scoresY, MONO, MUTED, 0.35, 0.9);
  const dots = add("···", lanes[count] + (laneWidth - 3 * adv) / 2, labelY, MONO, MUTED, 0.35, 0.9);

  // The token's state: one value a row, waiting in the first lane. The engine moves it and writes its values.
  const state = rows.map((y) => add(" .00", lane0 + (laneWidth - 4 * adv) / 2, y, MONO, FOCUS, 0.4, 1, true));

  // The next token: a column of five candidates on the right, or one line of three under the field on phones.
  const next = narrow
    ? { x: lane0, y: scoresY + 30, width: width - 2 * lane0, inline: true }
    : { x: outX, y: rows[0] + 1, width: outWidth, inline: false };
  label("NEXT TOKEN", next.x, narrow ? next.y : labelY, 0.45);
  const shown = narrow ? 3 : 5;
  const candidateSlots = Array.from({ length: shown }, (_, k) => ({
    word: add("", next.x, next.inline ? next.y : next.y + k * 21, SMALL, INK, 0.42, 0.95, true),
    share: add("", next.x, next.inline ? next.y : next.y + k * 21, MONO, MUTED, 0.36, 0.9),
  }));

  const tokensX = columns[0].x;
  const tokensRight = narrow ? width - x0 : x0 + used;

  const scene: Scene = {
    width,
    height,
    wide,
    narrow,
    fonts,
    sizes,
    adv,
    spacing: SPACING,
    values,
    laneWidth,
    lanes,
    rows,
    columns,
    ambient,
    state,
    dots,
    qk,
    scoresY,
    tokens: {
      x: tokensX,
      width: Math.round(tokensRight - tokensX),
      lines: tokenLines,
      y: tokenY,
      idY,
      gap: Math.round(sizes[SANS] * 0.72),
    },
    candidates: candidateSlots,
    next,
    statics,
    fade: clamp(x0 * 0.9, 12, 220),
  };
  placeCandidates(scene, candidates);
  return scene;
}

/* Writes a distribution into the candidate slots. In the column the shares are right-aligned; on a phone's single
   line each word is followed by its share, so the positions follow the words' measured widths. */
export function placeCandidates(scene: Scene, candidates: Candidates) {
  const { next, adv } = scene;
  const label = measure("NEXT TOKEN", scene.fonts[LABEL], SPACING);
  let x = next.x + label + 2 * adv;
  scene.candidates.forEach((slot, k) => {
    const [word, share] = candidates[k] ?? ["", 0];
    slot.word.text = word;
    slot.word.w = measure(word || " ", scene.fonts[SMALL]);
    slot.word.rest = k === 0 ? 0.58 : 0.42;
    slot.share.text = word ? formatShare(share) : "";
    slot.share.w = 3 * adv;
    if (next.inline) {
      slot.word.x = x;
      slot.share.x = x + slot.word.w + adv;
      x = slot.share.x + 3 * adv + 2.5 * adv;
    } else {
      slot.share.x = next.x + next.width - 3 * adv;
    }
  });
}

/* Lays the KV cache's tokens out with pretext's rich-inline flow: each token is an atomic item whose slot (the
   wider of the word and its id, plus the gap) goes in as extra width, so the row breaks like inline-blocks would.
   When the tokens need more lines than the band has, the oldest drop off the front. */
export function placeTokens(scene: Scene, tokens: readonly string[]): Placed[] {
  const box = scene.tokens;
  const font = scene.fonts[SANS];
  // Each slot is as wide as the wider of the word and its id, plus the gap; pretext gets that as extra width.
  const extra = tokens.map((text) => box.gap + Math.max(0, tokenId(text).length * scene.adv - measure(text, font)));
  for (let first = 0; first < tokens.length; first++) {
    const prepared = prepareRichInline(
      tokens.slice(first).map((text, k) => ({ text, font, break: "never" as const, extraWidth: extra[first + k] })),
    );
    const lines: RichInlineLineRange[] = [];
    let cursor: RichInlineCursor | undefined;
    while (lines.length <= box.lines) {
      const range = layoutNextRichInlineLineRange(prepared, box.width, cursor);
      if (range === null) break;
      lines.push(range);
      cursor = range.end;
    }
    if (lines.length > box.lines && first < tokens.length - 1) continue;
    const placed: Placed[] = [];
    lines.slice(0, box.lines).forEach((line, l) => {
      let x = box.x;
      for (const fragment of line.fragments) {
        x += fragment.gapBefore;
        const index = first + fragment.itemIndex;
        placed.push({ index, x, y: box.y[l], w: fragment.occupiedWidth - box.gap, idY: box.idY[l] });
        x += fragment.occupiedWidth;
      }
    });
    return placed;
  }
  return [];
}

/* Attention scores sit in the tile along the bottom, each under its token when the cache fits on one line, so a
   token and its score light together; on two lines they run in order instead. Never closer than a space apart. */
export function placeScores(scene: Scene, placed: Placed[]) {
  const { adv } = scene;
  const xs: number[] = [];
  let end = -Infinity;
  placed.forEach((p, j) => {
    let x = scene.tokens.lines === 1 ? p.x + p.w / 2 - 1.5 * adv : scene.tokens.x + j * 4 * adv;
    if (x < end + adv) x = end + adv;
    xs.push(x);
    end = x + 3 * adv;
  });
  return xs;
}
