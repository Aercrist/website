import { box, ease, label, line, lit, mulberry32, num, pulse, text, tone, type Ctx, type Kit, type Scene } from "./kit";

/* 2. A hybrid transformer: nine recurrent layers and one attention layer, in the order of IBM's Granite 4.0-H
   (its first ten layers of forty; attention sits at layer 5).

   The model underneath is a real one, only tiny and untrained: a Mamba-2 single-token step in each recurrent
   layer and causal softmax attention with a KV cache in the other, on seeded weights. Every cell and score on
   screen is computed by it. Each recurrent tile keeps a state of 32 values that is rewritten in place; the
   attention layer's cache gains one row for every token. Two memories, two ways of growing. */

const D = 4; // residual width
const E = 8; // recurrent inner width
const HEADS = 2;
const P = 4; // channels per head
const N = 4; // state per channel
const K = 4; // convolution taps
const HD = 4; // attention head width
const A = [1, 4]; // decay rate per head: one slow, one fast
const DT_BIAS = Math.log(Math.expm1(0.1));

const PATTERN = "MMMMMAMMMM";
const WORDS = ["The", "token", "moves", ".", "The", "weights", "stay", "put"];
const IDS = [0, 1, 2, 3, 0, 4, 5, 6];
const SEED = 20261118;
const PREFILLED = 5; // tokens already read when a pass begins

const silu = (v: number) => v / (1 + Math.exp(-v));
const softplus = (v: number) => Math.log1p(Math.exp(v));
const rmsnorm = (x: number[]) => {
  let s = 0;
  for (const v of x) s += v * v;
  const r = 1 / Math.sqrt(s / x.length + 1e-5);
  return x.map((v) => v * r);
};
const matvec = (W: number[][], x: number[]) => W.map((row) => row.reduce((s, w, i) => s + w * x[i], 0));

type Snapshot = { states: (number[] | null)[]; p: number[] };

/* Runs the eight tokens and keeps what the figure shows after each: every tile's state, and the attention row. */
export function simulate(): Snapshot[] {
  const rnd = mulberry32(SEED);
  const mat = (rows: number, cols: number) => {
    const b = Math.sqrt(3 / cols);
    return Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() * 2 - 1) * b));
  };
  const emb = Array.from({ length: 7 }, () => Array.from({ length: D }, () => rnd() * 2 - 1));
  const layers = [...PATTERN].map((kind) =>
    kind === "M"
      ? {
          kind: "M" as const,
          Win: mat(2 * E + 2 * N + HEADS, D),
          convW: mat(E + 2 * N, K),
          convB: Array.from({ length: E + 2 * N }, () => (rnd() * 2 - 1) * 0.5),
          Wout: mat(D, E),
          conv: Array.from({ length: E + 2 * N }, () => new Array<number>(K).fill(0)),
          h: Array.from({ length: E }, () => new Array<number>(N).fill(0)),
        }
      : { kind: "A" as const, Wq: mat(HD, D), Wk: mat(HD, D), Wv: mat(HD, D), Wo: mat(D, HD), keys: [] as number[][], values: [] as number[][] },
  );

  return IDS.map((id) => {
    let x = emb[id].slice();
    let p: number[] = [];
    for (const L of layers) {
      const u = rmsnorm(x);
      if (L.kind === "M") {
        const all = matvec(L.Win, u);
        const z = all.slice(0, E);
        const dtRaw = all.slice(2 * E + 2 * N);
        const c = all.slice(E, 2 * E + 2 * N).map((v, ch) => {
          const buf = L.conv[ch];
          buf.shift();
          buf.push(v);
          return silu(buf.reduce((s, bv, i) => s + bv * L.convW[ch][i], L.convB[ch]));
        });
        const xs = c.slice(0, E);
        const Bv = c.slice(E, E + N);
        const Cv = c.slice(E + N);
        const y = new Array<number>(E);
        for (let h = 0; h < HEADS; h++) {
          const dt = softplus(dtRaw[h] + DT_BIAS);
          const a = Math.exp(-dt * A[h]);
          for (let q = 0; q < P; q++) {
            const row = L.h[h * P + q];
            const xv = xs[h * P + q];
            let acc = 0;
            for (let s = 0; s < N; s++) {
              row[s] = a * row[s] + dt * Bv[s] * xv; // decay, write, in place
              acc += row[s] * Cv[s];
            }
            y[h * P + q] = acc + xv;
          }
        }
        const out = matvec(L.Wout, rmsnorm(y.map((v, i) => v * silu(z[i]))));
        x = x.map((v, i) => v + out[i]);
      } else {
        const q = matvec(L.Wq, u);
        L.keys.push(matvec(L.Wk, u)); // one new row, every token
        L.values.push(matvec(L.Wv, u));
        const s = L.keys.map((kj) => kj.reduce((acc, kv, i) => acc + kv * q[i], 0) / Math.sqrt(HD));
        const m = Math.max(...s);
        const e = s.map((v) => Math.exp(v - m));
        const Z = e.reduce((a, b) => a + b, 0);
        p = e.map((v) => v / Z);
        const o = new Array<number>(HD).fill(0);
        L.values.forEach((vj, j) => vj.forEach((vv, i) => (o[i] += p[j] * vv)));
        const out = matvec(L.Wo, o);
        x = x.map((v, i) => v + out[i]);
      }
    }
    return { states: layers.map((L) => (L.kind === "M" ? L.h.flat() : null)), p };
  });
}

const HOP = 150;
const TOKEN_MS = 2500;
const LEAD = 300;
const ATTN = 5;
const DIP = 720; // the time a token spends in the cache before moving on

/* When the token being read reaches layer `li`, measured from the start of its step. */
const arrive = (li: number) => (li <= ATTN ? li * HOP : li * HOP + DIP);

export function hybridScene(k: Kit): Scene {
  const { W, c, narrow } = k;
  const snaps = simulate();
  const peak = Math.max(...snaps.flatMap((s) => s.states.flatMap((st) => (st ? st.map(Math.abs) : []))));
  const live = WORDS.length - PREFILLED;

  const gap = narrow ? 3 : 7;
  const tileW = (W - gap * 9) / 10;
  const cell = narrow ? 5 : 9;
  const gridW = cell * N;
  const gridH = cell * E + 3; // a sliver between the two heads
  const yWord = 14;
  const yTile = 24;
  const tileH = gridH + (narrow ? 8 : 12);
  const yLayer = yTile + tileH + 13;
  const tx = (li: number) => li * (tileW + gap);
  const tcx = (li: number) => tx(li) + tileW / 2;

  const yKv = yLayer + 30;
  const rowH = 15;
  const kvX = narrow ? 0 : Math.round(tx(4));
  const kvW = W - kvX;
  const wordFont = k.sans(13);
  const m11 = k.mono(11);
  const wordW = Math.max(...WORDS.map((w) => k.width(w, wordFont)));
  const cellsW = 2 * HD * 5 + 4;
  const barX = kvX + cellsW + 10 + wordW + 12;
  const scoreW = 4 * k.adv;
  const barW = Math.max(20, kvW - (barX - kvX) - scoreW - 10);

  const ySide = narrow ? yKv + 14 + WORDS.length * rowH + 16 : yKv;
  const duration = LEAD + live * TOKEN_MS + 400;

  return {
    duration,
    height: narrow ? ySide + 44 : yKv + 16 + (WORDS.length - 1) * rowH + 12,
    draw(ctx: Ctx, t: number) {
      const rest = t >= duration;
      const step = Math.min(live - 1, Math.floor((t - LEAD) / TOKEN_MS)); // -1 before the first live token
      const local = step < 0 ? -1 : t - LEAD - step * TOKEN_MS;
      const token = PREFILLED + step; // index of the token being read

      /* A tile shows the newest token that has reached it. */
      const tokenAt = (li: number) => (rest ? WORDS.length - 1 : step < 0 ? PREFILLED - 1 : local >= arrive(li) ? token : token - 1);
      const touched = (li: number) => (rest || step < 0 ? 0 : pulse(local, arrive(li), 380));
      const appended = rest ? WORDS.length : step < 0 ? PREFILLED : local >= arrive(ATTN) + 150 ? token + 1 : token;
      const scoredAt = arrive(ATTN) + 300;
      const scored = rest ? WORDS.length - 1 : step < 0 ? PREFILLED - 1 : local >= scoredAt ? token : token - 1;

      // The token: one word, travelling the layer chain and dipping into the cache at the attention layer.
      if (!rest && step >= 0 && local < arrive(9) + 260) {
        let li = 0;
        for (let i = 0; i < 10; i++) if (local >= arrive(i)) li = i;
        const from = li === 0 ? tcx(0) - tileW : tcx(li - 1);
        const x = from + (tcx(li) - from) * ease((local - arrive(li)) / HOP);
        const half = k.width(WORDS[token], wordFont) / 2;
        const wx = Math.min(W - half, Math.max(half, x));
        k.glow(ctx, x, yTile + tileH / 2, tileW + 34, tileH + 30, 0.6);
        text(ctx, WORDS[token], wx, yWord, wordFont, tone(c.ink, 1), "center");
      }

      // The ten layers.
      for (let li = 0; li < 10; li++) {
        const x = tx(li);
        const e = touched(li);
        const attn = li === ATTN;
        box(ctx, x, yTile, tileW, tileH, tone(attn ? c.focus : c.ink, lit(attn ? 0.75 : 0.3, 0.95, e)), tone(attn ? c.surface : c.paper2, 1));
        text(ctx, narrow ? String(li) : `L${li}`, tcx(li), yLayer, k.mono(10), tone(attn ? c.focus : c.muted, 0.94), "center");
        if (attn) {
          const mid = yTile + tileH / 2;
          text(ctx, "q·k", tcx(li), mid + (narrow ? 4 : -2), m11, tone(c.focus, lit(0.9, 1, e)), "center");
          if (!narrow) label(ctx, k, "attn", tcx(li), mid + 14, 0.94, "center");
          continue;
        }
        const state = snaps[tokenAt(li)].states[li];
        if (!state) continue;
        const gx = Math.round(x + (tileW - gridW) / 2);
        const gy = Math.round(yTile + (tileH - gridH) / 2);
        for (let r = 0; r < E; r++) {
          for (let s = 0; s < N; s++) {
            const v = Math.abs(state[r * N + s]) / peak;
            ctx.fillStyle = tone(e > 0.25 ? c.focus : c.ink, 0.07 + 0.83 * Math.sqrt(v));
            ctx.fillRect(gx + s * cell, gy + r * cell + (r >= P ? 3 : 0), cell - 1, cell - 1);
          }
        }
      }

      // The cache: one row per token, appended; the scores are this token's and sum to one.
      const stemX = Math.round(tcx(ATTN)) + 0.5;
      const dipE = rest || step < 0 ? 0 : pulse(local, arrive(ATTN) + 60, 500);
      line(ctx, stemX, yLayer + 5, stemX, yKv - 11, tone(c.focus, lit(0.6, 1, dipE)));
      label(ctx, k, "kv cache · hbm", kvX, yKv);
      label(ctx, k, narrow ? "score" : "this token's scores", W, yKv, 0.94, "right");
      const p = snaps[scored].p;
      for (let j = 0; j < appended; j++) {
        const y = yKv + 16 + j * rowH;
        const fresh = !rest && step >= 0 && j === token ? pulse(local, arrive(ATTN) + 150, 600) : 0;
        if (fresh > 0.02) k.glow(ctx, kvX + (barX - kvX) / 2, y - 4, barX - kvX + 40, 34, fresh);
        // k and v: four values each, shown as marks. They are written once and never change.
        for (let i = 0; i < 2 * HD; i++) {
          ctx.fillStyle = tone(c.ink, lit(i < HD ? 0.62 : 0.34, 1, fresh));
          ctx.fillRect(kvX + i * 5 + (i >= HD ? 4 : 0), y - 8, 4, 8);
        }
        text(ctx, WORDS[j], kvX + cellsW + 10, y, wordFont, tone(c.ink, lit(0.78, 1, fresh)));
        if (j < p.length) {
          const se = rest || step < 0 || scored !== token ? 0 : pulse(local, scoredAt + j * 34, 520);
          const grow = rest || step < 0 || scored !== token ? 1 : ease((local - scoredAt - j * 34) / 200);
          ctx.fillStyle = tone(c.rule, 1);
          ctx.fillRect(barX, y - 5, barW, 1);
          ctx.fillStyle = tone(c.focus, lit(0.8, 1, se));
          ctx.fillRect(barX, y - 8, Math.max(1, barW * p[j] * grow), 7);
          text(ctx, num(p[j], 2, false).trim(), W, y, m11, tone(c.ink, lit(0.78, 1, se)), "right");
        }
      }

      // The two memories, counted.
      const kvValues = appended * 2 * HD;
      const half = narrow ? W / 2 : 0;
      label(ctx, k, "recurrent state", 0, ySide);
      text(ctx, narrow ? "9 × 32 = 288" : "9 × 32 = 288 values", 0, ySide + 17, m11, tone(c.ink, 0.9));
      text(ctx, narrow ? "fixed at any length" : "fixed, at any length", 0, ySide + 34, wordFont, tone(c.ink, 0.72));
      const bx = narrow ? half : 0;
      const by = narrow ? ySide : ySide + 62;
      const growE = rest || step < 0 ? 0 : pulse(local, arrive(ATTN) + 150, 600);
      label(ctx, k, "kv cache", bx, by);
      text(ctx, `8 × ${appended} = ${kvValues}${narrow ? "" : " values"}`, bx, by + 17, m11, tone(growE > 0.3 ? c.focus : c.ink, lit(0.9, 1, growE)));
      text(ctx, narrow ? "grows every token" : "one more row per token", bx, by + 34, wordFont, tone(c.ink, 0.72));
    },
  };
}
