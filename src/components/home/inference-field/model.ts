/* Illustrative data for the home page's inference field. Nothing here is measured: the numbers only have the shape
   of the real thing, after the Inkling 2 Small study. Weights are NVFP4 (4-bit values with a sign), a router picks
   two experts per layer, attention scores sum to one, and the next token comes from a short list of candidates.
   Everything is seeded, so a layout rebuild or a reload draws the same picture. */

/* Experts drawn per layer, one row each. The token's state carries one value per row. */
export const ROWS = 8;

/* The magnitudes a 4-bit E2M1 weight can take, and how often each is drawn: mostly small, as in a real checkpoint. */
const FP4 = [0, 0.5, 1, 1.5, 2, 3, 4, 6];
const FP4_ODDS = [0.18, 0.22, 0.2, 0.14, 0.1, 0.08, 0.05, 0.03];

export const MINUS = "−";

/* mulberry32: small, fast and good enough for texture. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* FNV-1a, for stable seeds and token ids from text. */
export function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function weight(next: () => number) {
  let roll = next();
  let magnitude = FP4[FP4.length - 1];
  for (let i = 0; i < FP4.length; i++) {
    roll -= FP4_ODDS[i];
    if (roll <= 0) {
      magnitude = FP4[i];
      break;
    }
  }
  return magnitude === 0 ? 0 : next() < 0.5 ? -magnitude : magnitude;
}

/* A weight, always four characters: " 1.5", "−0.5", " 0.0". Weights never change, so their text never does. */
export function formatWeight(w: number) {
  return (w < 0 ? MINUS : " ") + Math.abs(w).toFixed(1);
}

/* A value the core computes, always four characters: " .42", "−1.1". Fixed width, so a new value never moves. */
export function formatValue(v: number) {
  const a = Math.min(Math.abs(v), 9.9);
  const sign = v < 0 && a >= 0.005 ? MINUS : " ";
  return sign + (a >= 0.995 ? a.toFixed(1) : a.toFixed(2).slice(1));
}

/* A probability or score, three characters: ".71". */
export function formatShare(p: number) {
  return Math.min(p, 0.99).toFixed(2).slice(1);
}

/* GPT-2 ids for the punctuation, hashed ids for the rest. Illustrative either way. */
const KNOWN_IDS: Record<string, number> = { ".": 13, ",": 11 };

export function tokenId(token: string) {
  return String(KNOWN_IDS[token] ?? 120 + (hash(token) % 48000));
}

export function vector(seed: number) {
  const next = random(seed);
  return Array.from({ length: ROWS }, () => (next() * 2 - 1) * 1.4);
}

/* The state a token enters the core with. */
export function embedding(token: string) {
  return vector(hash(token) ^ 0x5bd1e995);
}

/* The state after a layer: new values each layer, each pass. */
export function layerOutput(pass: number, layer: number) {
  return vector(hash(`out ${pass} ${layer}`));
}

/* The two experts the router sends the token to. */
export function route(pass: number, layer: number): [number, number] {
  const next = random(hash(`route ${pass} ${layer}`));
  const first = Math.floor(next() * ROWS);
  const second = (first + 1 + Math.floor(next() * (ROWS - 1))) % ROWS;
  return first < second ? [first, second] : [second, first];
}

/* Attention over the tokens in the KV cache: a softmax with one or two clear winners. */
export function attention(pass: number, layer: number, count: number) {
  const next = random(hash(`attention ${pass} ${layer} ${count}`));
  const logits = Array.from({ length: count }, () => next() * 2.2);
  logits[Math.floor(next() * count)] += 2.6;
  const top = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - top));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function columnWeights(seed: number, values: number) {
  const next = random(seed);
  return Array.from({ length: ROWS }, () => Array.from({ length: values }, () => weight(next)));
}

export type Candidates = ReadonlyArray<readonly [string, number]>;

/* What the core says. The prompt sits in the KV cache; each step's first candidate is the token it emits.
   The lines are the study's own: the weights stay put, the token's state moves. No figures, nothing claimed. */
export type Sentence = { prompt: readonly string[]; steps: readonly Candidates[] };

export const SENTENCES: readonly Sentence[] = [
  {
    prompt: ["The", "token", "moves", ".", "The", "weights"],
    steps: [
      [["stay", 0.71], ["move", 0.12], ["wait", 0.06], ["rest", 0.04], ["sit", 0.02]],
      [["put", 0.83], ["still", 0.09], ["here", 0.04], ["fixed", 0.02], ["on", 0.01]],
      [[".", 0.88], [",", 0.05], [";", 0.03], ["and", 0.02], ["here", 0.01]],
    ],
  },
  {
    prompt: ["Weights", "stay", "beside", "the"],
    steps: [
      [["multipliers", 0.68], ["memory", 0.12], ["circuits", 0.09], ["compute", 0.05], ["cores", 0.03]],
      [["that", 0.74], ["which", 0.15], ["they", 0.05], ["in", 0.03], ["and", 0.02]],
      [["use", 0.81], ["need", 0.09], ["read", 0.05], ["feed", 0.03], ["hold", 0.01]],
      [["them", 0.88], ["it", 0.07], ["those", 0.03], ["these", 0.01], ["their", 0.01]],
      [[".", 0.9], [",", 0.05], [";", 0.02], ["and", 0.02], ["at", 0.01]],
    ],
  },
  {
    prompt: ["Your", "model", ",", "on", "its"],
    steps: [
      [["own", 0.77], ["new", 0.09], ["first", 0.06], ["custom", 0.04], ["next", 0.02]],
      [["silicon", 0.64], ["core", 0.18], ["chip", 0.09], ["hardware", 0.05], ["die", 0.02]],
      [[".", 0.91], [",", 0.04], ["!", 0.02], ["and", 0.02], ["at", 0.01]],
    ],
  },
];
