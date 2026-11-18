import { clearCache, layoutNextLine, prepareWithSegments, type LayoutCursor } from "@chenglou/pretext";

/* The chip plates: three small figures in the landing story, drawn in type on a canvas. pretext breaks the fill
   text into each shape line by line (a bank, a die, the chord of a wafer), so the silicon is literally made of
   what it holds: weight bytes in the SRAM, the persistent program in the compute dies, the design flow on the
   wafer. One slow loop each; every loop stops off-screen and stays still under reduced motion. */

export type PlateKind = "tile" | "package" | "wafer";

type Options = { kind: PlateKind; stage: HTMLElement; canvas: HTMLCanvasElement; onReady: () => void };

type RGB = [number, number, number];
type Ctx = CanvasRenderingContext2D;

type Text = { text: string; x: number; y: number };
type Mark = { text: string; x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

type Scene = {
  draw: (ctx: Ctx, t: number) => void;
  animated: boolean;
};

const START: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };

function readFamilies() {
  const root = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
  return { mono: read("--font-ibm-mono", '"IBM Plex Mono", monospace') };
}

/* The tokens are oklch: paint one into a pixel and read it back as sRGB. */
function resolveColours() {
  const root = getComputedStyle(document.documentElement);
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const read = (name: string, fallback: string): RGB => {
    if (!probe) return [13, 58, 45];
    probe.fillStyle = fallback;
    probe.fillStyle = root.getPropertyValue(name).trim() || fallback;
    probe.clearRect(0, 0, 1, 1);
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };
  return {
    ink: read("--color-ink", "#0d3a2d"),
    muted: read("--color-muted", "#1b795f"),
    accent: read("--color-accent", "#00be75"),
    paper: read("--color-paper", "#f0fcf9"),
  };
}

const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a})`;

/* A deterministic stream of FP4-ish weight bytes, so every visit draws the same silicon. */
function bytes(count: number, seed: number) {
  let s = seed;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    out.push(((s >> 8) & 0xff).toString(16).padStart(2, "0"));
  }
  return out.join(" ");
}

/* Flows prepared text into a shape a line at a time. `span(i, y)` gives each line's left edge and width, so the
   shape can be anything: a rectangle, a die, a wafer's chord. The text wraps round to its start when it runs out. */
function flow(
  prepared: ReturnType<typeof prepareWithSegments>,
  top: number,
  bottom: number,
  lineHeight: number,
  span: (y: number) => [number, number] | null,
  cursor: LayoutCursor = START,
): { lines: Text[]; cursor: LayoutCursor } {
  const lines: Text[] = [];
  let at = cursor;
  for (let y = top + lineHeight * 0.8; y <= bottom; y += lineHeight) {
    const s = span(y);
    if (!s || s[1] < 8) continue;
    let line = layoutNextLine(prepared, s[1], at);
    if (!line) {
      at = START;
      line = layoutNextLine(prepared, s[1], at);
      if (!line) break;
    }
    lines.push({ text: line.text.trimEnd(), x: s[0], y });
    at = line.end;
  }
  return { lines, cursor: at };
}

function ticks(ctx: Ctx, box: Box, colour: string) {
  const l = 6;
  const o = 4;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.beginPath();
  const corners: [number, number, number, number][] = [
    [box.x - o, box.y - o, 1, 1],
    [box.x + box.w + o, box.y - o, -1, 1],
    [box.x - o, box.y + box.h + o, 1, -1],
    [box.x + box.w + o, box.y + box.h + o, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.moveTo(x + 0.5 + dx * l, y + 0.5);
    ctx.lineTo(x + 0.5, y + 0.5);
    ctx.lineTo(x + 0.5, y + 0.5 + dy * l);
  }
  ctx.stroke();
}

function rect(ctx: Ctx, box: Box, colour: string) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(box.x) + 0.5, Math.round(box.y) + 0.5, Math.round(box.w) - 1, Math.round(box.h) - 1);
}

function texts(ctx: Ctx, lines: Text[], colour: string) {
  ctx.fillStyle = colour;
  for (const line of lines) ctx.fillText(line.text, line.x, line.y);
}

/* Every match of a pattern in the flowed lines, placed by character: the fills are monospaced. */
function marks(lines: Text[], pattern: RegExp, adv: number): Mark[] {
  const out: Mark[] = [];
  for (const line of lines) {
    for (const match of line.text.matchAll(pattern)) {
      out.push({ text: match[0], x: line.x + (match.index ?? 0) * adv, y: line.y });
    }
  }
  return out;
}

type Kit = { mono: string; label: string; adv: number; c: ReturnType<typeof resolveColours>; narrow: boolean };

/* 1. A die tile: SRAM banks of weight bytes, each beside a MAC array, with the on-chip network between the rows.
   A token's state walks the network and lights the arrays it passes. The weights never move. */
function tileScene(W: number, H: number, k: Kit): Scene {
  const { c, adv } = k;
  const die: Box = { x: 6, y: 26, w: W - 12, h: H - 34 };
  const pairs = W > 620 ? 5 : W > 420 ? 4 : 3;
  const pad = 10;
  const gap = 6;
  const lane = 18;
  const innerW = die.w - pad * 2;
  const pairW = (innerW - gap * (pairs - 1)) / pairs;
  const rowH = (die.h - pad * 2 - lane) / 2;
  const sram = prepareWithSegments(bytes(1400, 7), k.mono);
  const mac = prepareWithSegments(Array(400).fill("×").join(" "), k.mono);
  const arrow = prepareWithSegments(Array(200).fill("›").join(" "), k.mono);

  const banks: Text[][] = [];
  const arrays: { box: Box; lines: Text[] }[] = [];
  let cursor = START;
  for (let r = 0; r < 2; r++) {
    const y = die.y + pad + r * (rowH + lane);
    for (let p = 0; p < pairs; p++) {
      const x = die.x + pad + p * (pairW + gap);
      const bankW = Math.floor(pairW * 0.6);
      const macBox: Box = { x: x + bankW + 4, y, w: pairW - bankW - 4, h: rowH };
      const bank = flow(sram, y, y + rowH - 2, 11, () => [x, bankW], cursor);
      cursor = bank.cursor;
      banks.push(bank.lines);
      arrays.push({ box: macBox, lines: flow(mac, y, y + rowH - 2, 11, () => [macBox.x + 2, macBox.w - 2]).lines });
    }
  }
  const laneY = die.y + pad + rowH + lane / 2 + 3;
  const laneLines = flow(arrow, laneY - 9, laneY + 1, 11, () => [die.x + pad, innerW]).lines;

  return {
    animated: true,
    draw(ctx, t) {
      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText("DIE TILE", die.x, 14);
      const key = k.narrow ? "SRAM · MAC" : "SRAM BANK · MAC ARRAY · NOC";
      ctx.fillText(key, die.x + die.w - key.length * adv * 1.1, 14);

      ticks(ctx, die, rgba(c.muted, 0.7));
      rect(ctx, die, rgba(c.ink, 0.35));

      ctx.font = k.mono;
      for (const bank of banks) texts(ctx, bank, rgba(c.ink, 0.26));

      // The token: a lit point walking the network, once across every six seconds.
      const phase = (t / 6000) % 1;
      const tokenX = die.x + pad + phase * innerW;
      for (const { box, lines } of arrays) {
        const near = Math.max(0, 1 - Math.abs(box.x + box.w / 2 - tokenX) / (pairW * 0.9));
        if (near > 0) {
          ctx.fillStyle = rgba(c.accent, 0.18 * near);
          ctx.fillRect(box.x, box.y, box.w, box.h);
        }
        rect(ctx, box, rgba(c.ink, 0.16 + 0.3 * near));
        texts(ctx, lines, rgba(c.ink, 0.22 + 0.5 * near));
      }
      texts(ctx, laneLines, rgba(c.muted, 0.35));
      ctx.fillStyle = rgba(c.accent, 0.95);
      ctx.beginPath();
      ctx.arc(tokenX, laneY - 3.5, 3, 0, Math.PI * 2);
      ctx.fill();
    },
  };
}

/* 2. A package: four compute dies between HBM stacks. One persistent program flows through all four dies as a
   single text, and its stages light in order, handing off with flags. */
function packageScene(W: number, H: number, k: Kit): Scene {
  const { c, adv } = k;
  const sub: Box = { x: 6, y: 26, w: W - 12, h: H - 34 };
  const pad = 12;
  const gap = 8;
  const hbmW = Math.max(38, Math.floor(sub.w * 0.11));
  const innerH = sub.h - pad * 2;
  const hbmH = (innerH - gap) / 2;
  const coreX = sub.x + pad + hbmW + gap;
  const coreW = sub.w - pad * 2 - (hbmW + gap) * 2;
  const dieW = (coreW - gap) / 2;
  const dieH = hbmH;

  const stages: string[] = [];
  for (let i = 1; i <= 240; i++) stages.push(`s${String(i).padStart(2, "0")}`, i % 4 === 0 ? "»" : "›");
  const program = prepareWithSegments(stages.join(" "), k.mono);
  const hbm = prepareWithSegments(bytes(900, 31), k.mono);

  const hbms: { box: Box; lines: Text[] }[] = [];
  const dies: Box[] = [];
  const lines: Text[] = [];
  let cursor = START;
  for (let r = 0; r < 2; r++) {
    const y = sub.y + pad + r * (hbmH + gap);
    for (const x of [sub.x + pad, sub.x + sub.w - pad - hbmW]) {
      const box = { x, y, w: hbmW, h: hbmH };
      hbms.push({ box, lines: flow(hbm, y + 14, y + hbmH - 2, 10, () => [x + 4, hbmW - 8]).lines });
    }
    for (let d = 0; d < 2; d++) {
      const box = { x: coreX + d * (dieW + gap), y, w: dieW, h: dieH };
      dies.push(box);
      const f = flow(program, box.y + 2, box.y + box.h - 3, 11, () => [box.x + 6, box.w - 12], cursor);
      cursor = f.cursor;
      lines.push(...f.lines);
    }
  }
  const steps = marks(lines, /s\d{2,3}/g, adv);

  return {
    animated: true,
    draw(ctx, t) {
      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText("PACKAGE", sub.x, 14);
      const key = k.narrow ? "4 DIES · HBM" : "4 COMPUTE DIES · 4 HBM STACKS · ONE PROGRAM";
      ctx.fillText(key, sub.x + sub.w - key.length * adv * 1.1, 14);

      ticks(ctx, sub, rgba(c.muted, 0.7));
      rect(ctx, sub, rgba(c.ink, 0.3));

      ctx.font = k.mono;
      for (const { box, lines: l } of hbms) {
        rect(ctx, box, rgba(c.ink, 0.22));
        ctx.fillStyle = rgba(c.muted, 0.8);
        ctx.fillText("HBM", box.x + 4, box.y + 11);
        texts(ctx, l, rgba(c.ink, 0.16));
      }
      for (const box of dies) rect(ctx, box, rgba(c.ink, 0.35));
      texts(ctx, lines, rgba(c.ink, 0.24));

      // The program counter: one stage every 140ms, with a short trail behind it.
      const head = Math.floor(t / 140) % Math.max(1, steps.length);
      for (let back = 0; back < 7; back++) {
        const step = steps[(head - back + steps.length) % steps.length];
        if (!step) continue;
        const a = 1 - back / 7;
        if (back === 0) {
          ctx.fillStyle = rgba(c.accent, 0.35);
          ctx.fillRect(step.x - 2, step.y - 9, step.text.length * adv + 4, 12);
        }
        ctx.fillStyle = rgba(c.ink, 0.25 + 0.75 * a);
        ctx.fillText(step.text, step.x, step.y);
      }
    },
  };
}

/* 3. A wafer: the design flow, from architecture to tape-out, flowed into the wafer's chords by pretext. A probe
   sorts the dies in raster order, the way a wafer is tested, and the good ones keep a green mark. */
function waferScene(W: number, H: number, k: Kit): Scene {
  const { c } = k;
  const r = Math.min(H / 2 - 10, W / 2 - 10);
  const cx = W / 2;
  const cy = H / 2;
  const words = prepareWithSegments(
    Array(60)
      .fill("architecture · rtl · verification · physical design · timing closure · gdsii · tape-out ·")
      .join(" "),
    k.mono,
  );
  const inner = r - 6;
  const { lines } = flow(words, cy - inner, cy + inner, 11, (y) => {
    const dy = y - 3.5 - cy;
    if (Math.abs(dy) >= inner) return null;
    const half = Math.sqrt(inner * inner - dy * dy);
    return [cx - half, half * 2];
  });

  const dw = k.narrow ? 22 : 28;
  const dh = k.narrow ? 18 : 22;
  const dieBoxes: Box[] = [];
  const cols = Math.ceil((r * 2) / dw) + 2;
  const rows = Math.ceil((r * 2) / dh) + 2;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = cx - (cols / 2) * dw + i * dw;
      const y = cy - (rows / 2) * dh + j * dh;
      const corners = [
        [x, y],
        [x + dw, y],
        [x, y + dh],
        [x + dw, y + dh],
      ];
      if (corners.every(([px, py]) => (px - cx) ** 2 + (py - cy) ** 2 < (r - 4) ** 2)) dieBoxes.push({ x, y, w: dw, h: dh });
    }
  }
  // A fixed handful of dies that fail the sort, so the map reads as real.
  const bad = new Set(dieBoxes.map((_, i) => i).filter((i) => (i * 37 + 11) % 23 === 0));

  return {
    animated: true,
    draw(ctx, t) {
      ctx.font = k.mono;
      texts(ctx, lines, rgba(c.ink, 0.16));

      ctx.strokeStyle = rgba(c.ink, 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI / 2 + 0.05, Math.PI / 2 - 0.05 + Math.PI * 2);
      ctx.stroke();
      // The notch.
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + r - 0.4);
      ctx.lineTo(cx, cy + r - 6);
      ctx.lineTo(cx + 5, cy + r - 0.4);
      ctx.stroke();

      const sweep = Math.floor(t / 70) % (dieBoxes.length + 30);
      dieBoxes.forEach((box, i) => {
        rect(ctx, box, rgba(c.ink, 0.14));
        if (i < sweep) {
          if (bad.has(i)) {
            ctx.fillStyle = rgba(c.muted, 0.5);
            ctx.fillRect(box.x + box.w / 2 - 1.5, box.y + box.h / 2 - 1.5, 3, 3);
          } else {
            ctx.fillStyle = rgba(c.accent, 0.13);
            ctx.fillRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
          }
        }
        if (i === sweep) {
          ctx.fillStyle = rgba(c.accent, 0.55);
          ctx.fillRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
        }
      });

      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText("WAFER", 6, 14);
      const sorted = Math.min(sweep, dieBoxes.length);
      const good = [...Array(sorted).keys()].filter((i) => !bad.has(i)).length;
      const tally = `SORT ${String(good).padStart(3, "0")} / ${dieBoxes.length}`;
      ctx.fillText(tally, W - 6 - tally.length * k.adv * 1.1, 14);
    },
  };
}

const BUILDERS: Record<PlateKind, (W: number, H: number, k: Kit) => Scene> = {
  tile: tileScene,
  package: packageScene,
  wafer: waferScene,
};

export async function createPlate({ kind, stage, canvas, onReady }: Options): Promise<() => void> {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const { mono: family } = readFamilies();
  if (document.fonts?.load) {
    await Promise.race([
      document.fonts.load(`400 9px ${family}`, "0123456789abcdef ×›» SRAMBNKCOPUDIEW").catch(() => undefined),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]);
  }
  const c = resolveColours();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let scene: Scene | null = null;
  let W = 0;
  let H = 0;
  let kit: Kit;
  let frame = 0;
  let visible = false;
  const t0 = performance.now();

  const build = () => {
    const rectNow = stage.getBoundingClientRect();
    W = Math.round(rectNow.width);
    H = Math.round(rectNow.height);
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = W < 520;
    const mono = `400 9px ${family}`;
    ctx.font = mono;
    const adv = ctx.measureText("0000000000").width / 10;
    kit = { mono, label: `400 9px ${family}`, adv, c, narrow };
    scene = BUILDERS[kind](W, H, kit);
  };

  const paint = (now: number) => {
    if (!scene) return;
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";
    // Under reduced motion the plate holds one composed frame.
    scene.draw(ctx, reduced.matches ? 2600 : now - t0);
  };

  const loop = (now: number) => {
    paint(now);
    frame = visible && !reduced.matches && scene?.animated ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => {
    if (!frame) frame = requestAnimationFrame(loop);
  };

  build();
  paint(performance.now());
  onReady();

  const resize = new ResizeObserver(() => {
    build();
    paint(performance.now());
  });
  resize.observe(stage);

  const seen = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) kick();
  });
  seen.observe(stage);

  const onFonts = () => {
    clearCache();
    build();
    paint(performance.now());
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);
  const onMotion = () => (reduced.matches ? paint(performance.now()) : kick());
  reduced.addEventListener("change", onMotion);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    seen.disconnect();
    document.fonts?.removeEventListener?.("loadingdone", onFonts);
    reduced.removeEventListener("change", onMotion);
  };
}
