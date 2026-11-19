import { box, ease, label, line, lit, mulberry32, num, pulse, text, tone, type Ctx, type Kit, type Scene } from "./kit";

/* 3. An LLM with a mixture of experts, on the package from our DeepSeek-V4.1-Flash study: two dies and eight
   HBM3E stacks, the weights in HBM, FP8 arithmetic, a hardware router. Every token picks 6 of 384 experts in
   every layer, so only those six sets of weights leave memory.

   All 384 experts are drawn, 48 to a stack. For each layer the router scores them (seeded numbers here), a real
   top-6 selection picks the winners, and a softmax over the six gives their mixing weights. Which expert sits in
   which stack, and which die reads it, is the figure's choice: a schematic, not a layout. */

const EXPERTS = 384;
const TOP = 6;
const STACKS = 8;
const PER = EXPERTS / STACKS;
const LAYERS = 6;
const SEED = 4100;

type Pick = { id: number; gate: number };

/* The router, run once per layer: score every expert, keep the top six, normalise their gates. */
export function route(): Pick[][] {
  return Array.from({ length: LAYERS }, (_, l) => {
    const rnd = mulberry32(SEED + l * 97);
    const scores = Array.from({ length: EXPERTS }, () => (rnd() + rnd() + rnd() - 1.5) * 2.2);
    const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]).slice(0, TOP);
    const max = scores[order[0]];
    const e = order.map((i) => Math.exp(scores[i] - max));
    const z = e.reduce((a, b) => a + b, 0);
    return order.map((id, i) => ({ id, gate: e[i] / z })).sort((a, b) => a.id - b.id);
  });
}

const LAYER_MS = 1600;
const LEAD = 300;
const AT = { sweep: 0, pick: 420, stream: 520, land: 860 };

export function llmScene(k: Kit): Scene {
  const { W, c, narrow } = k;
  const picks = route();

  const cols = narrow ? 8 : 12;
  const rows = PER / cols;
  const pitch = Math.floor((W - (narrow ? 24 : 48)) / 4 / cols);
  const stackW = cols * pitch;
  const gap = (W - stackW * 4) / 3;
  const stackH = rows * pitch;

  const dieGap = Math.max(8, gap);
  const dieW = (W - dieGap) / 2;
  const m11 = k.mono(11);
  const entryW = 10 * k.adv;
  const perRow = Math.max(1, Math.floor((dieW - 14) / (entryW + 6)));
  /* Tall enough for the busiest die in any layer. */
  const busiest = Math.max(...picks.flatMap((layer) => [0, 1].map((d) => layer.filter((p) => (Math.floor(p.id / PER) % 4 < 2 ? 0 : 1) === d).length)));
  const dieH = 30 + Math.ceil(busiest / perRow) * 16 + 8;

  const yTop = 22;
  const yRouter = yTop + stackH + 24;
  const yDie = yRouter + 10;
  const yBottom = yDie + dieH + 16;
  const yFoot = yBottom + stackH + 16;

  /* Stacks 0 to 3 sit above the dies and 4 to 7 below; the left two of each row feed die 0. */
  const place = (id: number) => {
    const stack = Math.floor(id / PER);
    const within = id % PER;
    const col = stack % 4;
    const top = stack < 4;
    const x = col * (stackW + gap) + (within % cols) * pitch;
    const y = (top ? yTop : yBottom) + Math.floor(within / cols) * pitch;
    return { x, y, top, die: col < 2 ? 0 : 1 };
  };
  const cells = Array.from({ length: EXPERTS }, (_, id) => place(id));
  const duration = LEAD + LAYERS * LAYER_MS + 300;

  return {
    duration,
    height: yFoot + 8,
    draw(ctx: Ctx, t: number) {
      const rest = t >= duration;
      const layer = rest ? LAYERS - 1 : Math.min(LAYERS - 1, Math.floor((t - LEAD) / LAYER_MS));
      const local = rest ? LAYER_MS : layer < 0 ? -1 : t - LEAD - layer * LAYER_MS;
      const chosen = layer >= 0 && local >= AT.pick ? picks[layer] : [];
      const chosenSet = new Set(chosen.map((p) => p.id));
      const pickE = rest ? 0 : pulse(local, AT.pick, 600);
      const landE = rest ? 0 : pulse(local, AT.land, 600);
      const reach = rest ? 1 : ease((local - AT.stream) / 320);
      const landed = rest || local >= AT.land;

      label(ctx, k, narrow ? "hbm3e · stacks 0–3" : "hbm3e · stacks 0–3 · expert weights", 0, 12);
      label(ctx, k, narrow ? "stacks 4–7" : "hbm3e · stacks 4–7", 0, yFoot);
      label(ctx, k, "384 experts", W, 12, 0.94, "right");

      // The dies, under their streams.
      for (let d = 0; d < 2; d++) {
        const x = d * (dieW + dieGap);
        box(ctx, x, yDie, dieW, dieH, tone(c.ink, lit(0.45, 0.9, landE)), tone(c.surface, 1));
      }

      // The streams: the six chosen experts' weights, leaving memory for the die below or above them.
      if (chosen.length && reach > 0) {
        for (const p of chosen) {
          const cell = cells[p.id];
          const x = Math.round(cell.x + (pitch - 2) / 2) + 0.5;
          const from = cell.top ? cell.y + pitch - 2 : cell.y;
          const to = cell.top ? yDie : yDie + dieH;
          line(ctx, x, from, x, from + (to - from) * reach, tone(c.focus, lit(0.75, 1, pickE)), 1);
        }
      }

      // All 384 experts. The router's sweep passes over every one; six stay lit.
      const sweeping = !rest && layer >= 0 && local < AT.pick + 200;
      for (let id = 0; id < EXPERTS; id++) {
        const cell = cells[id];
        const on = chosenSet.has(id);
        if (on) {
          k.glow(ctx, cell.x + pitch / 2 - 1, cell.y + pitch / 2 - 1, pitch + 22, pitch + 22, lit(0.35, 1, pickE));
          ctx.fillStyle = tone(c.focus, 1);
        } else {
          const e = sweeping ? pulse(local, AT.sweep + (id / EXPERTS) * 340, 90) : 0;
          ctx.fillStyle = tone(c.ink, lit(0.2, 0.55, e));
        }
        ctx.fillRect(cell.x, cell.y, pitch - 2, pitch - 2);
      }

      // The router's line.
      const shownLayer = Math.max(0, layer) + 1;
      const said = narrow ? `layer ${shownLayer} · router picks 6 of 384` : `layer ${shownLayer} · the router picks 6 of 384`;
      const note = "1.6% of the layer's experts read";
      // The streams pass behind the words.
      ctx.fillStyle = tone(c.surface, 1);
      ctx.fillRect(0, yRouter - 10, said.length * (k.adv10 + 1.2) + 6, 14);
      if (!narrow) ctx.fillRect(W - note.length * (k.adv10 + 1.2) - 6, yRouter - 10, note.length * (k.adv10 + 1.2) + 6, 14);
      label(ctx, k, said, 0, yRouter, lit(0.94, 1, pickE));
      if (!narrow) label(ctx, k, note, W, yRouter, 0.94, "right");

      // What reaches each die: the expert and its mixing weight.
      for (let d = 0; d < 2; d++) {
        const x = d * (dieW + dieGap);
        label(ctx, k, `die ${d} · fp8`, x + 10, yDie + 17);
        if (!landed) continue;
        const mine = chosen.filter((p) => cells[p.id].die === d);
        mine.forEach((p, i) => {
          const ex = x + 10 + (i % perRow) * (entryW + 6);
          const ey = yDie + 37 + Math.floor(i / perRow) * 16;
          if (landE > 0.02) k.glow(ctx, ex + entryW / 2, ey - 4, entryW + 26, 28, landE);
          text(ctx, `e${String(p.id).padStart(3, "0")}`, ex, ey, m11, tone(c.ink, lit(0.9, 1, landE)));
          text(ctx, `×${num(p.gate, 2, false).trim()}`, ex + 5 * k.adv, ey, m11, tone(c.focus, lit(0.9, 1, landE)));
        });
      }
    },
  };
}
