import { layoutWithLines, measureNaturalWidth, prepareWithSegments } from "@chenglou/pretext";

/* What every chip plate draws with: the three faces, the tones, measured widths, and the light a touched glyph
   gives off. A scene is a pure function of time, so any frame can be drawn on its own: the rest frame, a frame
   mid-pass, or the still shown under reduced motion. */

export type RGB = [number, number, number];
export type Ctx = CanvasRenderingContext2D;

export type Colours = { ink: RGB; muted: RGB; focus: RGB; accent: RGB; rule: RGB; paper2: RGB; surface: RGB };

export type Scene = {
  /* One pass, in milliseconds. draw(duration) is the rest frame. */
  duration: number;
  /* The height the scene needs at this width, in CSS pixels. */
  height: number;
  draw: (ctx: Ctx, t: number) => void;
};

export type Kit = {
  W: number;
  narrow: boolean;
  c: Colours;
  mono: (px: number) => string;
  sans: (px: number) => string;
  /* Advance of one mono character at 11px and at 10px. */
  adv: number;
  adv10: number;
  width: (text: string, font: string) => number;
  wrap: (text: string, font: string, maxWidth: number, lineHeight: number) => string[];
  glow: (ctx: Ctx, cx: number, cy: number, w: number, h: number, e: number) => void;
};

export const tone = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ease = (u: number) => {
  const v = clamp01(u);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};

/* Energy: 1 at the moment something is touched, then an exponential fall. 0 before it. */
export const pulse = (t: number, at: number, tau = 450) => (t < at ? 0 : Math.exp(-(t - at) / tau));

/* Rest to peak by energy, the hero's curve: quick up, slow down. */
export const lit = (rest: number, peak: number, e: number) => rest + (peak - rest) * e * (2 - e);

/* A fixed-width number: a true minus sign, no leading zero below one when `lead` is false. */
export function num(v: number, digits: number, lead = true) {
  const mag = Math.abs(v).toFixed(digits);
  const body = lead ? mag : mag.replace(/^0(?=\.)/, "");
  return (v < 0 && Number(mag) !== 0 ? "−" : " ") + body;
}

/* Labels: mono caps, tracked. */
export function label(ctx: Ctx, k: Kit, text: string, x: number, y: number, alpha = 0.94, align: CanvasTextAlign = "left") {
  ctx.font = k.mono(10);
  ctx.fillStyle = tone(k.c.muted, alpha);
  ctx.textAlign = align;
  const tracked = "letterSpacing" in ctx;
  if (tracked) ctx.letterSpacing = "1.2px";
  ctx.fillText(text.toUpperCase(), x, y);
  if (tracked) ctx.letterSpacing = "0px";
  ctx.textAlign = "left";
}

export function text(ctx: Ctx, value: string, x: number, y: number, font: string, colour: string, align: CanvasTextAlign = "left") {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = "left";
}

/* A hairline on the half pixel. */
export function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, colour: string, width = 1) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function box(ctx: Ctx, x: number, y: number, w: number, h: number, stroke: string, fill?: string) {
  const rx = Math.round(x) + 0.5;
  const ry = Math.round(y) + 0.5;
  const rw = Math.round(w) - 1;
  const rh = Math.round(h) - 1;
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(rx, ry, rw, rh);
}

/* A small seeded generator, so every visit draws the same picture. */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeKit(W: number, c: Colours, families: { mono: string; sans: string }): Kit {
  const mono = (px: number) => `400 ${px}px ${families.mono}`;
  const sans = (px: number) => `300 ${px}px ${families.sans}`;

  const widths = new Map<string, number>();
  const width = (value: string, font: string) => {
    const key = font + "\n" + value;
    let w = widths.get(key);
    if (w === undefined) {
      w = measureNaturalWidth(prepareWithSegments(value, font));
      widths.set(key, w);
    }
    return w;
  };
  const wraps = new Map<string, string[]>();
  const wrap = (value: string, font: string, maxWidth: number, lineHeight: number) => {
    const key = `${font}\n${maxWidth}\n${value}`;
    let lines = wraps.get(key);
    if (!lines) {
      lines = layoutWithLines(prepareWithSegments(value, font), maxWidth, lineHeight).lines.map((l) => l.text.trimEnd());
      wraps.set(key, lines);
    }
    return lines;
  };

  /* The glow: one soft accent sprite, stretched under whatever is lit. */
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const sctx = sprite.getContext("2d");
  if (sctx) {
    const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, tone(c.accent, 0.85));
    g.addColorStop(0.45, tone(c.accent, 0.32));
    g.addColorStop(1, tone(c.accent, 0));
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
  }
  const glow = (ctx: Ctx, cx: number, cy: number, w: number, h: number, e: number) => {
    if (e < 0.02) return;
    ctx.globalAlpha = Math.min(1, 0.7 * e);
    ctx.drawImage(sprite, cx - w / 2, cy - h / 2, w, h);
    ctx.globalAlpha = 1;
  };

  return {
    W,
    narrow: W < 480,
    c,
    mono,
    sans,
    adv: width("0000000000", mono(11)) / 10,
    adv10: width("0000000000", mono(10)) / 10,
    width,
    wrap,
    glow,
  };
}
