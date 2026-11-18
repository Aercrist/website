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

/* 1. A die tile: SRAM banks of weight bytes, each beside the MAC array that reads it, with the on-chip network
   between the rows. Three tokens are in flight on the network at once, each serving one row: as a token reaches a
   tile it branches into that tile's MAC array, and the bank's inner column of bytes is read across the gap. The
   bytes themselves never move. */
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

  type Tile = { row: number; col: number; bankBox: Box; macBox: Box; bankLines: Text[]; macLines: Text[]; reads: Mark[] };
  const tiles: Tile[] = [];
  let cursor = START;
  for (let row = 0; row < 2; row++) {
    const y = die.y + pad + row * (rowH + lane);
    for (let col = 0; col < pairs; col++) {
      const x = die.x + pad + col * (pairW + gap);
      const bankW = Math.floor(pairW * 0.6);
      const bankBox: Box = { x, y, w: bankW, h: rowH };
      const macBox: Box = { x: x + bankW + 4, y, w: pairW - bankW - 4, h: rowH };
      const bank = flow(sram, y, y + rowH - 2, 11, () => [x, bankW], cursor);
      cursor = bank.cursor;
      // The inner column: the last byte of every line, the one nearest the multipliers.
      const reads = bank.lines.map((line) => {
        const at = Math.max(0, line.text.length - 2);
        return { text: line.text.slice(at), x: line.x + at * adv, y: line.y };
      });
      const macLines = flow(mac, y, y + rowH - 2, 11, () => [macBox.x + 3, macBox.w - 4]).lines;
      tiles.push({ row, col, bankBox, macBox, bankLines: bank.lines, macLines, reads });
    }
  }
  const laneY = die.y + pad + rowH + lane / 2;
  const laneLines = flow(arrow, laneY - 7, laneY + 4, 11, () => [die.x + pad, innerW]).lines;

  const PERIOD = 7000;
  const TOKENS = [
    { offset: 0, row: 0 },
    { offset: 0.36, row: 1 },
    { offset: 0.68, row: 0 },
  ];
  const reach = pairW * 0.42; // a tile lights only while a token is at it

  return {
    animated: true,
    draw(ctx, t) {
      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText("DIE TILE", die.x, 14);
      const key = k.narrow ? "SRAM · MAC · NOC" : "SRAM BANK · MAC ARRAY · NOC";
      ctx.fillText(key, die.x + die.w - key.length * adv * 1.1, 14);

      ticks(ctx, die, rgba(c.muted, 0.7));
      rect(ctx, die, rgba(c.ink, 0.35));

      ctx.font = k.mono;
      texts(ctx, laneLines, rgba(c.muted, 0.3));

      const positions = TOKENS.map(({ offset, row }) => ({
        row,
        x: die.x + pad + (((t / PERIOD + offset) % 1) * innerW),
      }));

      for (const tile of tiles) {
        const centre = tile.macBox.x + tile.macBox.w / 2;
        let act = 0;
        for (const token of positions) {
          if (token.row !== tile.row) continue;
          const d = Math.abs(token.x - centre);
          if (d < reach) act = Math.max(act, 1 - d / reach);
        }
        act = act * act * (3 - 2 * act); // smoothstep: crisp on, crisp off

        // The weights: still, always. Only the inner column brightens as it is read.
        texts(ctx, tile.bankLines, rgba(c.ink, 0.24));
        if (act > 0.02) {
          ctx.fillStyle = rgba(c.ink, 0.24 + 0.66 * act);
          for (const read of tile.reads) ctx.fillText(read.text, read.x, read.y);
          // The read: a short bridge from each lit byte across the gap into the array.
          ctx.strokeStyle = rgba(c.accent, 0.7 * act);
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (const read of tile.reads) {
            const y = Math.round(read.y - 3) + 0.5;
            ctx.moveTo(read.x + read.text.length * adv + 1, y);
            ctx.lineTo(tile.macBox.x + 1, y);
          }
          ctx.stroke();

          ctx.fillStyle = rgba(c.accent, 0.2 * act);
          ctx.fillRect(tile.macBox.x, tile.macBox.y, tile.macBox.w, tile.macBox.h);

          // The spur: the network branches at right angles into this tile's array.
          const sx = Math.round(centre) + 0.5;
          ctx.strokeStyle = rgba(c.accent, 0.85 * act);
          ctx.beginPath();
          ctx.moveTo(sx, laneY);
          ctx.lineTo(sx, tile.row === 0 ? tile.macBox.y + tile.macBox.h : tile.macBox.y);
          ctx.stroke();
        }
        rect(ctx, tile.macBox, rgba(c.ink, 0.16 + 0.4 * act));
        texts(ctx, tile.macLines, rgba(c.ink, 0.2 + 0.65 * act));
      }

      for (const token of positions) {
        ctx.fillStyle = rgba(c.accent, 0.95);
        ctx.beginPath();
        ctx.arc(token.x, laneY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

/* 2. A package: four compute dies between HBM stacks. One persistent program flows through all four dies as a
   single text. Every die runs its part at once, stage by stage, handing off at each » flag; four stages ahead of
   each die's cursor, the next weights stream in from the HBM stack beside it. */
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

  const stages: string[] = [];
  for (let i = 1; i <= 240; i++) stages.push(`s${String(i).padStart(2, "0")}`, i % 4 === 0 ? "»" : "›");
  const program = prepareWithSegments(stages.join(" "), k.mono);
  const hbm = prepareWithSegments(bytes(900, 31), k.mono);

  // Pushed in reading order, so die i sits beside HBM stack i: top-left, top-right, bottom-left, bottom-right.
  const hbms: { box: Box; lines: Text[]; left: boolean }[] = [];
  const dies: { box: Box; lines: Text[]; ops: Mark[] }[] = [];
  let cursor = START;
  for (let r = 0; r < 2; r++) {
    const y = sub.y + pad + r * (hbmH + gap);
    for (const left of [true, false]) {
      const x = left ? sub.x + pad : sub.x + sub.w - pad - hbmW;
      hbms.push({ box: { x, y, w: hbmW, h: hbmH }, lines: flow(hbm, y + 14, y + hbmH - 2, 10, () => [x + 4, hbmW - 8]).lines, left });
    }
    for (let d = 0; d < 2; d++) {
      const box = { x: coreX + d * (dieW + gap), y, w: dieW, h: hbmH };
      const f = flow(program, box.y + 2, box.y + box.h - 3, 11, () => [box.x + 6, box.w - 12], cursor);
      cursor = f.cursor;
      dies.push({ box, lines: f.lines, ops: marks(f.lines, /s\d{2,3}|»/g, adv) });
    }
  }

  const STEP = 260;

  return {
    animated: true,
    draw(ctx, t) {
      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText("PACKAGE", sub.x, 14);
      const key = k.narrow ? "4 DIES · HBM · ONE PROGRAM" : "4 COMPUTE DIES · 4 HBM STACKS · ONE PROGRAM";
      ctx.fillText(key, sub.x + sub.w - key.length * adv * 1.1, 14);

      ticks(ctx, sub, rgba(c.muted, 0.7));
      rect(ctx, sub, rgba(c.ink, 0.3));

      ctx.font = k.mono;
      for (const { box, lines } of hbms) {
        rect(ctx, box, rgba(c.ink, 0.22));
        ctx.fillStyle = rgba(c.muted, 0.8);
        ctx.fillText("HBM", box.x + 4, box.y + 11);
        texts(ctx, lines, rgba(c.ink, 0.16));
      }

      const tick = Math.floor(t / STEP);
      const within = (t % STEP) / STEP;

      dies.forEach((die, i) => {
        rect(ctx, die.box, rgba(c.ink, 0.35));
        texts(ctx, die.lines, rgba(c.ink, 0.22));
        const ops = die.ops;
        if (!ops.length) return;
        // Every die runs at once, each a few stages out of phase with the last: one program, four places.
        const head = (tick + i * 5) % ops.length;

        // A short trail of finished stages.
        for (let back = 1; back < 4; back++) {
          const op = ops[(head - back + ops.length) % ops.length];
          ctx.fillStyle = rgba(c.ink, 0.22 + 0.5 * (1 - back / 4));
          ctx.fillText(op.text, op.x, op.y);
        }

        const op = ops[head];
        if (op.text === "»") {
          // A flag: the handoff. It flashes and rings, then the next stage starts.
          ctx.fillStyle = rgba(c.accent, 0.5 * (1 - within));
          ctx.beginPath();
          ctx.arc(op.x + adv / 2, op.y - 3.5, 4 + 6 * within, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgba(c.ink, 1);
          ctx.fillText(op.text, op.x, op.y);
        } else {
          ctx.fillStyle = rgba(c.accent, 0.4);
          ctx.fillRect(op.x - 2, op.y - 9, op.text.length * adv + 4, 12);
          ctx.fillStyle = rgba(c.ink, 1);
          ctx.fillText(op.text, op.x, op.y);
        }

        // Prefetch: four stages ahead, the next weights are already streaming in from this die's HBM stack.
        let ahead = head;
        for (let n = 0; n < 4; ) {
          ahead = (ahead + 1) % ops.length;
          if (ops[ahead].text !== "»") n++;
        }
        const next = ops[ahead];
        ctx.strokeStyle = rgba(c.accent, 0.6);
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(next.x - 2) + 0.5, Math.round(next.y - 9) + 0.5, Math.round(next.text.length * adv + 3), 12);

        const stack = hbms[i];
        const row = stack.lines[(tick + i * 2) % Math.max(1, stack.lines.length)];
        if (row) {
          ctx.fillStyle = rgba(c.accent, 0.3);
          ctx.fillRect(stack.box.x + 2, row.y - 8, stack.box.w - 4, 10);
          ctx.fillStyle = rgba(c.ink, 0.75);
          ctx.fillText(row.text, row.x, row.y);

          // The stream: across the gap from the stack into the die's near edge, moving inward.
          const fromX = stack.left ? stack.box.x + stack.box.w : stack.box.x;
          const toX = stack.left ? die.box.x : die.box.x + die.box.w;
          const y = Math.round(row.y - 3) + 0.5;
          ctx.strokeStyle = rgba(c.accent, 0.85);
          ctx.setLineDash([2, 2]);
          ctx.lineDashOffset = (stack.left ? -1 : 1) * (t / 60);
          ctx.beginPath();
          ctx.moveTo(fromX, y);
          ctx.lineTo(toX, y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
        }
      });
    },
  };
}

/* 3. A wafer, before any silicon: the design flow, from architecture to tape-out, flowed into the wafer's chords
   by pretext. The flow signs off stage by stage, every mention of the live stage lit; each stage locks in a
   measured number. Only at tape-out does the die grid appear: the silicon comes last. */
function waferScene(W: number, H: number, k: Kit): Scene {
  const { c, adv } = k;
  const r = Math.min(H / 2 - 16, W / 2 - 10);
  const cx = W / 2;
  const cy = H / 2 + 8;
  const STAGES = [
    { name: "architecture", metric: "PERF MODEL" },
    { name: "rtl", metric: "CYCLES" },
    { name: "verification", metric: "COVERAGE" },
    { name: "physical design", metric: "AREA" },
    { name: "timing closure", metric: "FMAX" },
    { name: "gdsii", metric: "POWER" },
    { name: "tape-out", metric: "SIGN-OFF" },
  ];
  const words = prepareWithSegments(
    Array(60)
      .fill(STAGES.map((s) => s.name).join(" · ") + " ·")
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
  // Each stage's words, placed: a two-word stage is matched word by word, so a line break inside it still lights.
  const stageMarks = STAGES.map((s) => marks(lines, new RegExp(s.name.split(" ").join("|"), "g"), adv));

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

  const STAGE_MS = 1100;
  const HOLD_MS = 2600;
  const PERIOD = STAGES.length * STAGE_MS + HOLD_MS;

  return {
    animated: true,
    draw(ctx, t) {
      const at = t % PERIOD;
      const live = Math.min(STAGES.length - 1, Math.floor(at / STAGE_MS));
      const taped = at >= (STAGES.length - 1) * STAGE_MS;
      const grid = taped ? Math.min(1, (at - (STAGES.length - 1) * STAGE_MS) / 900) : 0;

      ctx.font = k.mono;
      // At tape-out the words recede and the dies come forward.
      const recede = 1 - 0.6 * grid;
      texts(ctx, lines, rgba(c.ink, 0.13 * recede));
      stageMarks.forEach((ms, s) => {
        if (s > live) return;
        const now = s === live;
        for (const m of ms) {
          if (now) {
            ctx.fillStyle = rgba(c.accent, 0.32);
            ctx.fillRect(m.x - 1, m.y - 9, m.text.length * adv + 2, 12);
          }
          ctx.fillStyle = rgba(c.ink, (now ? 0.95 : 0.34) * (now ? 1 : recede));
          ctx.fillText(m.text, m.x, m.y);
        }
      });

      ctx.strokeStyle = rgba(c.ink, 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI / 2 + 0.05, Math.PI / 2 - 0.05 + Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + r - 0.4);
      ctx.lineTo(cx, cy + r - 6);
      ctx.lineTo(cx + 5, cy + r - 0.4);
      ctx.stroke();

      // Tape-out: the die grid arrives, the first moment there is silicon in the picture.
      if (grid > 0) {
        ctx.fillStyle = rgba(c.accent, 0.1 * grid);
        for (const box of dieBoxes) {
          ctx.fillRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
          rect(ctx, box, rgba(c.ink, 0.3 * grid));
        }
      }

      // The readout: the stage, and every measured number locked in so far.
      ctx.font = k.label;
      ctx.fillStyle = rgba(c.muted, 0.9);
      ctx.fillText(taped ? "WAFER · TAPE-OUT" : "WAFER · PRE-SILICON", 6, 14);
      const step = `${String(live + 1).padStart(2, "0")}/${String(STAGES.length).padStart(2, "0")} ${STAGES[live].name.toUpperCase()}`;
      ctx.fillText(step, W - 6 - step.length * adv * 1.1, 14);

      if (!k.narrow) {
        const x = W - 6 - 15 * adv * 1.1;
        STAGES.forEach((s, i) => {
          const y = 40 + i * 14;
          const done = i < live || (i === live && taped);
          ctx.fillStyle = rgba(i <= live ? c.ink : c.muted, i <= live ? 0.8 : 0.35);
          ctx.fillText(s.metric, x, y);
          ctx.fillText(done ? "ok" : i === live ? ".." : "--", x + 12 * adv * 1.1, y);
        });
      }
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
