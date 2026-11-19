import { ease, label, line, lit, num, pulse, text, tone, type Ctx, type Kit, type Scene } from "./kit";

/* 1. A state-space model: one channel of Mamba, replayed token by token.

   The inputs below are recorded from the public checkpoint state-spaces/mamba-130m (block 1, channel 656) reading
   "The token moves. The weights": the step size dt, the channel input x and the input matrix B for two of the
   channel's sixteen states. Everything else on screen is computed here, as the released code does it:

     a = exp(-dt * lam)      how much of the old state is kept
     w = dt * B * x          what this token writes
     h = a * h + w           the register, rewritten in place

   The state is two registers before the first token and two registers after the last. Nothing grows. */

const TOKENS = ["The", "token", "moves", ".", "The", "weights"];
const DT = [0.02526, 0.05972, 0.002317, 0.01834, 0.4849, 0.04983];
const X = [-0.05294, 0.06838, -0.05484, -0.02701, -0.04765, 0.06608];
const B = [
  [0.2833, 0.5815, 0.4663, 0.3762, 0.5211, 0.3956],
  [-1.095, -1.043, -1.068, -1.123, -0.8207, -0.982],
];
const LAM = [0.4476, 14.95];
const NAMES = ["slow", "fast"];

type Step = { a: number; w: number; h: number };

/* The recurrence, run once: steps[state][token]. w and h are scaled by 1000 for display. */
export function simulate(): Step[][] {
  return LAM.map((lam, s) => {
    let h = 0;
    return TOKENS.map((_, i) => {
      const a = Math.exp(-DT[i] * lam);
      const w = DT[i] * B[s][i] * X[i];
      h = a * h + w;
      return { a, w: w * 1000, h: h * 1000 };
    });
  });
}

const STEP = 1250;
const LEAD = 300;
const AT = { dt: 160, a: 340, w: 520, h: 700 };

export function ssmScene(k: Kit): Scene {
  const { W, c, narrow } = k;
  const steps = simulate();
  const peak = Math.max(...steps.flat().map((s) => Math.abs(s.h)));
  const n = TOKENS.length;

  const tiny = W < 300; // the smallest phones: tighter labels, smaller words
  const L = tiny ? 38 : narrow ? 46 : 92;
  const colW = (W - L) / n;
  const cx = (i: number) => L + colW * (i + 0.5);
  const wordFont = k.sans(tiny ? 11 : narrow ? 13 : 14);
  const m11 = k.mono(11);
  const m10 = k.mono(10);

  const yWord = 16;
  const yDt = 37;
  const base = [68, 112]; // the two traces' zero lines
  const amp = 21;
  const yHead = 148;
  const yRow = [168, 186];
  const yNote = 212;

  const span = W - L;
  const col = narrow
    ? { lam: L, a: L + span * 0.2, w: L + span * 0.46, h: L + span * 0.76 }
    : { lam: L, a: L + span * 0.16, w: L + span * 0.47, h: L + span * 0.76 };
  const head = narrow
    ? { lam: "lam", a: "a", w: "w ×1000", h: "h ×1000" }
    : { lam: "lam", a: "a = exp(−dt·lam)", w: "w = dt·B·x  ×1000", h: "h = a·h + w  ×1000" };

  const notes = TOKENS.map((_, i) => {
    const dt = num(DT[i], 3, false).trim();
    const keep = Math.round(steps[1][i].a * 100);
    if (i === 0) return "The first token writes into empty registers.";
    if (DT[i] > 0.2) return `dt jumps to ${dt}: the fast register is replaced, the slow one overwritten.`;
    if (steps[1][i].a > 0.9) return `dt is tiny (${dt}): both registers hold what they have.`;
    return `dt is small (${dt}): the slow register holds, the fast one keeps ${keep}%.`;
  });
  const closing = "Six tokens read. The state is the same two registers, rewritten in place.";
  const noteFont = k.sans(13);

  const duration = LEAD + n * STEP + 500;

  const noteLines = Math.max(...[...notes, closing].map((s) => k.wrap(s, noteFont, W, 17).length));

  return {
    duration,
    height: yNote + noteLines * 17 - 6,
    draw(ctx: Ctx, t: number) {
      const rest = t >= duration;
      const cur = Math.min(n - 1, Math.floor((t - LEAD) / STEP)); // the token being read; -1 before the first
      const start = (i: number) => LEAD + i * STEP;
      /* The newest token whose stage `offset` has happened. */
      const shown = (offset: number) => (cur < 0 ? -1 : t >= start(cur) + offset ? cur : cur - 1);

      // The token cursor: one light, hopping along the sentence.
      if (cur >= 0 && !rest) {
        const from = cur === 0 ? cx(0) - colW * 0.6 : cx(cur - 1);
        const x = from + (cx(cur) - from) * ease((t - start(cur)) / 160);
        k.glow(ctx, x, yWord - 5, 64, 34, 0.75);
      }

      label(ctx, k, narrow ? "in" : "token in", 0, yWord);
      text(ctx, "dt", 0, yDt, m11, tone(c.ink, 0.72));
      TOKENS.forEach((word, i) => {
        const here = i === cur && !rest;
        const seen = rest || i <= cur;
        text(ctx, word, cx(i), yWord, wordFont, tone(c.ink, here ? 1 : seen ? 0.72 : 0.38), "center");
        if (rest || i <= shown(AT.dt)) {
          const e = rest ? 0 : pulse(t, start(i) + AT.dt);
          const big = DT[i] > 0.2;
          text(ctx, num(DT[i], 3, false).trim(), cx(i), yDt, m11, tone(big ? c.focus : c.ink, lit(big ? 0.95 : 0.72, 1, e)), "center");
        }
      });

      // The traces: h after each token, both registers on one scale.
      const hi = shown(AT.h);
      steps.forEach((row, s) => {
        const y0 = base[s];
        text(ctx, tiny ? NAMES[s] : `h ${NAMES[s]}`, 0, y0 + 4, m11, tone(c.ink, 0.72));
        line(ctx, L, y0 + 0.5, W, y0 + 0.5, tone(c.rule, 1));
        row.forEach((st, i) => {
          if (!rest && i > hi) return;
          const grow = rest ? 1 : ease((t - start(i) - AT.h) / 260);
          const e = rest ? 0 : pulse(t, start(i) + AT.h);
          const hgt = (st.h / peak) * amp * grow;
          const bw = narrow ? 10 : 14;
          if (e > 0.02) k.glow(ctx, cx(i), y0 - hgt / 2, 44, 44, e);
          ctx.fillStyle = tone(i === cur && !rest ? c.focus : c.ink, lit(0.7, 1, e));
          ctx.fillRect(Math.round(cx(i) - bw / 2), y0 - Math.max(hgt, 0), bw, Math.max(Math.abs(hgt), 1));
        });
      });

      // The registers: one row each, the same cells rewritten for every token.
      label(ctx, k, narrow ? "state" : "ssm_state", 0, yHead);
      (Object.keys(col) as (keyof typeof col)[]).forEach((key) => text(ctx, head[key], col[key], yHead, m10, tone(c.muted, 0.94)));
      line(ctx, 0, yHead + 6.5, W, yHead + 6.5, tone(c.rule, 1));
      steps.forEach((row, s) => {
        const y = yRow[s];
        text(ctx, NAMES[s], 0, y, m11, tone(c.ink, 0.9));
        text(ctx, num(LAM[s], 2).trim(), col.lam, y, m11, tone(c.ink, 0.72));
        const cell = (x: number, idx: number, offset: number, value: (st: Step) => string, wCh: number) => {
          const e = rest || idx < 0 ? 0 : pulse(t, start(idx) + offset);
          const str = idx < 0 ? "·" : value(row[idx]);
          if (e > 0.02) k.glow(ctx, x + (wCh * k.adv) / 2, y - 4, wCh * k.adv + 30, 30, e);
          text(ctx, str, x, y, m11, tone(e > 0.3 ? c.focus : c.ink, lit(0.78, 1, e)));
        };
        const ai = rest ? n - 1 : shown(AT.a);
        const wi = rest ? n - 1 : shown(AT.w);
        const hIdx = rest ? n - 1 : shown(AT.h);
        cell(col.a, ai, AT.a, (st) => num(st.a, 3, false).trim(), 4);
        cell(col.w, wi, AT.w, (st) => num(st.w, 2), 6);
        if (hIdx < 0) text(ctx, " 0.00", col.h, y, m11, tone(c.ink, 0.78));
        else cell(col.h, hIdx, AT.h, (st) => num(st.h, 2), 6);
      });

      // One sentence on what this token did, computed from its numbers.
      const said = rest ? closing : hi >= 0 ? notes[hi] : "Both registers start at zero.";
      k.wrap(said, noteFont, W, 17).forEach((ln, i) => text(ctx, ln, 0, yNote + i * 17, noteFont, tone(c.ink, 0.78)));
    },
  };
}
