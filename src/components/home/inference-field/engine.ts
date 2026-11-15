import {
  INK,
  LABEL,
  MONO,
  MUTED,
  SANS,
  SPACING,
  buildScene,
  forgetMeasurements,
  measure,
  placeCandidates,
  placeScores,
  placeTokens,
  type Column,
  type Families,
  type Glyph,
  type Placed,
  type Scene,
} from "./layout";
import {
  ROWS,
  SENTENCES,
  attention,
  embedding,
  formatShare,
  formatValue,
  layerOutput,
  route,
  tokenId,
  type Candidates,
} from "./model";

/* The inference field's engine: one canvas, drawn once at rest and only animated while something is happening.
   A pass is one decode step. The newest token's state enters the first lane, hops from layer to layer, lights only
   the two experts the router picks (the weights never change, they only light up), visits the shared attention
   tile on the full-attention layers, and reaches the next-token head; the winner flies back into the KV cache.
   Hover runs passes, touch runs one on first view and one per tap, reduced motion keeps it still. */

type Token = { text: string; serial: number };

type Slot = {
  serial: number;
  w: number;
  word: Glyph;
  id: Glyph;
  score: Glyph;
  x: number;
  y: number;
  tx: number;
  ty: number;
  sx: number;
  tsx: number;
};

type Flight = { text: string; x0: number; y0: number; x1: number; y1: number; t0: number; dur: number; w: number };

type Options = { stage: HTMLElement; canvas: HTMLCanvasElement; onReady: () => void };

const DECAY_MS = 450; // energy half-life is about 0.31s
const TWEEN_MS = 110;
const LAMP = 0.3; // how much the pointer's light lifts nearby glyphs
const LAYER_MS = 190;
const FLIGHT_MS = 600;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => t * (2 - t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/* next/font puts the real family names in these variables; never fall through to system-ui, which pretext
   cannot measure reliably. */
function readFamilies(): Families {
  const root = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
  return {
    mono: read("--font-ibm-mono", '"IBM Plex Mono", monospace'),
    sans: read("--font-ibm-sans", '"IBM Plex Sans", sans-serif'),
  };
}

/* Waits for the faces pretext will measure, but never more than two seconds: if one arrives later, the
   loadingdone handler measures again. */
async function loadFonts(families: Families) {
  if (!document.fonts?.load) return;
  const loads = Promise.all([
    document.fonts.load(`400 10px ${families.mono}`, "0123456789 .−·›↓ KVCACHELAYERSTOUNXPIMqke"),
    document.fonts.load(`300 14px ${families.sans}`, "Weights stay beside the multipliers"),
  ]).catch(() => undefined);
  await Promise.race([loads, new Promise((resolve) => setTimeout(resolve, 2000))]);
}

/* The design tokens are oklch; painting one into a pixel and reading it back gives sRGB in any browser. A browser
   that cannot parse the token keeps the brand hex underneath. */
function resolveColours() {
  const root = getComputedStyle(document.documentElement);
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const read = (name: string, fallback: string): [number, number, number] => {
    if (!probe) return [13, 58, 45];
    probe.fillStyle = fallback;
    probe.fillStyle = root.getPropertyValue(name).trim() || fallback;
    probe.clearRect(0, 0, 1, 1);
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };
  return {
    tones: [read("--color-ink", "#0d3a2d"), read("--color-muted", "#1b795f"), read("--color-focus", "#0b6e4f")],
    accent: read("--color-accent", "#00be75"),
  };
}

/* A soft round of the accent green, stretched under a lit glyph. Plain source-over: additive light does nothing
   on mint paper, a tint does. */
function glowSprite([r, g, b]: [number, number, number]) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${r},${g},${b},0.5)`);
  gradient.addColorStop(0.45, `rgba(${r},${g},${b},0.2)`);
  gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

export async function createField({ stage, canvas, onReady }: Options): Promise<() => void> {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;

  const families = readFamilies();
  await loadFonts(families);

  const colours = resolveColours();
  const tones = colours.tones.map(([r, g, b]) => `rgb(${r} ${g} ${b})`);
  const sprite = glowSprite(colours.accent);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(hover: none), (pointer: coarse)");
  let motion = !reduced.matches;

  let scene!: Scene;
  let width = 0;
  let height = 0;
  let dpr = 1;

  // What the core is saying.
  let sentence = 0;
  let generated = 0;
  let serial = 0;
  let cache: Token[] = SENTENCES[0].prompt.map((text) => ({ text, serial: serial++ }));
  let shown: Candidates = SENTENCES[0].steps[0];
  let slots: Slot[] = [];

  // The token's state.
  let stateValues = embedding(SENTENCES[0].prompt[SENTENCES[0].prompt.length - 1]);
  let stateLane = 0;
  let hop: { from: number; to: number; t0: number; dur: number; next: number[] } | null = null;
  let stateFade = 1;
  let stateFadeTarget = 1;
  let contextFade = 1;
  let contextFadeTarget = 1;
  let flight: Flight | null = null;

  // Passes and their timed steps.
  let passes = 0;
  let running = false;
  let queued = false;
  let passesSinceMove = 0;
  let events: { at: number; run: (now: number) => void }[] = [];
  let unsorted = false;

  // Pointer, visibility, loop.
  const lamp = { x: -1e4, y: -1e4, level: 0, target: 0 };
  let inside = false;
  let probed = "";
  let dwell = 0;
  let touchDown: { x: number; y: number; t: number } | null = null;
  let autoPlayed = false;
  let onScreen = false;
  let visible = !document.hidden;
  let raf = 0;
  let last = 0;
  let resizeFrame = 0;

  // Draw lists, rebuilt with the scene and when the tokens change.
  let plain: Glyph[] = [];
  let all: Glyph[] = [];

  const lastToken = () => cache[cache.length - 1]?.text ?? "";

  function rebuildLists() {
    const state = new Set(scene.state);
    plain = scene.statics.filter((g) => !state.has(g)).sort((a, b) => a.face - b.face || a.tone - b.tone);
    all = [...scene.statics, ...slots.flatMap((s) => [s.word, s.id, s.score])];
  }

  function writeState() {
    scene.state.forEach((g, r) => (g.text = formatValue(stateValues[r])));
  }

  function setTokens(list: Token[], animate: boolean) {
    const placed: Placed[] = placeTokens(
      scene,
      list.map((t) => t.text),
    );
    const first = placed.length ? placed[0].index : 0;
    const kept = list.slice(first);
    const xs = placeScores(scene, placed);
    const rest = attention(-1, 1, kept.length);
    const previous = new Map(slots.map((s) => [s.serial, s]));
    slots = placed.map((p, j) => {
      const token = list[p.index];
      let slot = previous.get(token.serial);
      if (!slot) {
        const id = tokenId(token.text);
        slot = {
          serial: token.serial,
          w: p.w,
          word: {
            text: token.text,
            x: p.x,
            y: p.y,
            w: measure(token.text, scene.fonts[SANS]),
            face: SANS,
            tone: INK,
            rest: 0.55,
            peak: 0.95,
            e: 0,
            glow: true,
          },
          id: { text: id, x: 0, y: 0, w: id.length * scene.adv, face: MONO, tone: MUTED, rest: 0.34, peak: 0.85, e: 0, glow: false },
          score: {
            text: formatShare(rest[j] ?? 0),
            x: xs[j],
            y: scene.scoresY,
            w: 3 * scene.adv,
            face: MONO,
            tone: MUTED,
            rest: 0.3,
            peak: 0.9,
            e: 0,
            glow: true,
          },
          x: p.x,
          y: p.y,
          tx: p.x,
          ty: p.y,
          sx: xs[j],
          tsx: xs[j],
        };
      }
      slot.tx = p.x;
      slot.ty = p.y;
      slot.tsx = xs[j];
      if (!animate) {
        slot.x = p.x;
        slot.y = p.y;
        slot.sx = xs[j];
      }
      return slot;
    });
    cache = kept;
    positionSlots();
    rebuildLists();
  }

  function positionSlots() {
    for (const s of slots) {
      s.word.x = s.x + (s.w - s.word.w) / 2;
      s.word.y = s.y;
      s.id.x = s.x + (s.w - s.id.w) / 2;
      s.id.y = s.y + 14;
      s.score.x = s.sx;
      s.score.y = scene.scoresY;
    }
  }

  /* Abandons any pass and puts everything at rest: used off-screen, on resize and when motion is turned off. */
  function settle() {
    events = [];
    running = false;
    queued = false;
    hop = null;
    flight = null;
    stateLane = 0;
    stateValues = embedding(lastToken());
    stateFade = stateFadeTarget = 1;
    contextFade = contextFadeTarget = 1;
    if (!scene) return;
    writeState();
    for (const g of all) g.e = 0;
    for (const s of slots) {
      s.x = s.tx;
      s.y = s.ty;
      s.sx = s.tsx;
    }
    positionSlots();
  }

  function rebuild(force = false) {
    const rect = stage.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (!force && w === width && h === height && ratio === dpr) return;
    width = w;
    height = h;
    dpr = ratio;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textBaseline = "alphabetic";
    settle();
    scene = buildScene(w, h, families, shown);
    stage.style.setProperty("--field-fade", `${Math.round(scene.fade)}px`);
    slots = [];
    setTokens(cache, false);
    writeState();
    draw(performance.now());
  }

  /* ---- Passes ---- */

  function requestPass() {
    if (!motion || !scene) return;
    if (running) {
      queued = true;
      return;
    }
    startPass(performance.now());
  }

  function startPass(now: number) {
    running = true;
    passesSinceMove++;
    const pass = passes++;
    let t = now;
    const at = (dt: number, run: (now: number) => void) => events.push({ at: t + dt, run });
    unsorted = true;

    // A finished sentence makes way for the next one before the pass starts.
    const finished = generated >= SENTENCES[sentence].steps.length;
    const target = finished ? (sentence + 1) % SENTENCES.length : sentence;
    const step = SENTENCES[target].steps[finished ? 0 : generated];
    const winner = step[0][0];
    const count = Math.min(finished ? SENTENCES[target].prompt.length : cache.length, 12);
    if (finished) {
      at(0, () => (contextFadeTarget = 0));
      at(340, () => {
        sentence = target;
        generated = 0;
        setTokens(
          SENTENCES[target].prompt.map((text) => ({ text, serial: serial++ })),
          false,
        );
        shown = SENTENCES[target].steps[0];
        placeCandidates(scene, shown);
        contextFadeTarget = 1;
      });
      t += 760;
    }

    // In: the newest token lights and its state fills the first lane, row by row.
    at(0, () => {
      const slot = slots[slots.length - 1];
      if (slot) {
        slot.word.e = 1;
        slot.id.e = 0.9;
      }
      stateValues = embedding(lastToken());
      writeState();
    });
    for (let r = 0; r < ROWS; r++) at(90 + r * 24, () => (scene.state[r].e = 1));
    t += 90 + ROWS * 24 + 60;

    // Layer by layer.
    const layers = scene.columns.length;
    const values = scene.values;
    for (let i = 0; i < layers; i++) {
      at(0, () => {
        const label = scene.columns[i]?.label;
        if (label) label.e = 0.85;
      });
      if (scene.columns[i].attention) {
        // Down to the shared attention tile: each cached token gets a score, and lights by it.
        const scores = attention(pass, i, count);
        const top = Math.max(...scores);
        for (let k = 0; k < 3; k++) at(k * 34, () => {
          const dot = scene.columns[i]?.trace[k];
          if (dot) dot.e = 1;
        });
        at(90, () => (scene.qk.e = 1));
        for (let j = 0; j < count; j++) {
          at(110 + j * 20, () => {
            const slot = slots[j];
            if (!slot) return;
            const share = scores[j] / top;
            slot.score.text = formatShare(scores[j]);
            slot.score.e = 0.35 + 0.65 * share;
            slot.word.e = Math.max(slot.word.e, share);
          });
        }
        t += 110 + count * 20 + 90;
      }
      // The router picks two experts; only their rows compute, swept from the state's side.
      const [a, b] = route(pass, i);
      at(0, () => {
        const router = scene.columns[i]?.router;
        if (router) {
          router.text = `› e${a} e${b}`;
          router.e = 1;
        }
        scene.state[a].e = 1;
        scene.state[b].e = 1;
      });
      [a, b].forEach((r, k) => {
        for (let c = 0; c < values; c++) {
          at(36 + k * 28 + c * 32, () => {
            const cell = scene.columns[i]?.cells[r]?.[c];
            if (cell) cell.e = 1;
          });
        }
      });
      const output = layerOutput(pass, i);
      at(140, (time) => (hop = { from: i, to: i + 1, t0: time, dur: 160, next: output }));
      t += LAYER_MS;
    }

    // Past the layers in view to the next-token head.
    at(0, () => (scene.dots.e = 1));
    t += 120;
    at(0, () => {
      shown = step;
      placeCandidates(scene, step);
    });
    for (let k = 0; k < scene.candidates.length; k++) {
      at(k * 40, () => {
        const candidate = scene.candidates[k];
        if (!candidate) return;
        const p = step[k]?.[1] ?? 0;
        candidate.word.e = k === 0 ? 1 : 0.2 + 0.6 * Math.sqrt(p);
        candidate.share.e = k === 0 ? 1 : 0.3;
      });
    }
    t += scene.candidates.length * 40 + 140;

    // The winner flies into the KV cache.
    at(0, (time) => {
      const from = scene.candidates[0].word;
      const landing = placeTokens(
        scene,
        [...cache.map((c) => c.text), winner],
      );
      const spot = landing[landing.length - 1];
      if (!spot) return;
      flight = { text: winner, x0: from.x, y0: from.y, x1: spot.x, y1: spot.y, t0: time, dur: FLIGHT_MS, w: measure(winner, scene.fonts[SANS]) };
    });
    t += FLIGHT_MS;
    at(0, () => {
      flight = null;
      generated++;
      setTokens([...cache, { text: winner, serial: serial++ }], true);
      const slot = slots[slots.length - 1];
      if (slot) {
        slot.word.e = 1;
        slot.id.e = 0.9;
      }
    });
    t += 150;

    // The state goes back to the input, as the new token's.
    at(0, () => (stateFadeTarget = 0));
    at(260, () => {
      hop = null;
      stateLane = 0;
      stateValues = embedding(winner);
      writeState();
      stateFadeTarget = 1;
    });
    t += 620;
    at(0, () => finishPass());
    request();
  }

  function finishPass() {
    running = false;
    if (!motion) return;
    if (queued) {
      queued = false;
      startPass(performance.now());
      return;
    }
    // Keep talking while the pointer is over the field and has moved lately.
    if (inside && passesSinceMove < 3) {
      events.push({ at: performance.now() + 420, run: () => inside && !running && startPass(performance.now()) });
      unsorted = true;
    }
  }

  /* ---- Pointer ---- */

  const fine = (event: PointerEvent) => event.pointerType === "mouse" || event.pointerType === "pen";

  function pointAt(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function hitRow(x: number, y: number): { column: Column; row: number; key: string } | null {
    const { rows, adv, values } = scene;
    const pitch = rows[1] - rows[0];
    const row = Math.floor((y - (rows[0] - pitch + 4)) / pitch);
    if (row < 0 || row >= ROWS) return null;
    const span = (values * 5 - 1) * adv;
    const columns = [...scene.columns, ...scene.ambient];
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i];
      if (x >= column.x - 3 && x <= column.x + span + 3) return { column, row, key: `${i}:${row}` };
    }
    return null;
  }

  function hitToken(x: number, y: number) {
    const size = scene.sizes[SANS];
    return slots.some((s) => x >= s.x - 4 && x <= s.x + s.w + 4 && y >= s.y - size - 2 && y <= s.y + 16);
  }

  /* Hovering a row of weights lights it at once, swept left to right like the state does. */
  function probe(column: Column, row: number, now: number) {
    column.cells[row].forEach((cell, c) =>
      events.push({ at: now + c * 32, run: () => (cell.e = Math.max(cell.e, 0.8)) }),
    );
    unsorted = true;
  }

  const onEnter = (event: PointerEvent) => {
    if (!fine(event) || !scene) return;
    inside = true;
    if (!motion) return;
    const { x, y } = pointAt(event);
    lamp.x = x;
    lamp.y = y;
    lamp.target = 1;
    window.clearTimeout(dwell);
    // A short dwell, so a pointer that only crosses the field on its way somewhere starts nothing.
    dwell = window.setTimeout(() => inside && requestPass(), 140);
    request();
  };

  const onMove = (event: PointerEvent) => {
    if (!fine(event) || !scene) return;
    inside = true;
    passesSinceMove = 0;
    if (!motion) return;
    const { x, y } = pointAt(event);
    lamp.x = x;
    lamp.y = y;
    lamp.target = 1;
    const hit = hitRow(x, y);
    if (hit && hit.key !== probed) probe(hit.column, hit.row, performance.now());
    probed = hit?.key ?? "";
    if (!running && hitToken(x, y)) requestPass();
    request();
  };

  const onLeave = (event: PointerEvent) => {
    if (!fine(event)) return;
    inside = false;
    probed = "";
    lamp.target = 0;
    window.clearTimeout(dwell);
    request();
  };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    touchDown = { x: event.clientX, y: event.clientY, t: performance.now() };
  };

  const onUp = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || !touchDown) return;
    const moved = Math.hypot(event.clientX - touchDown.x, event.clientY - touchDown.y);
    const quick = performance.now() - touchDown.t < 600;
    touchDown = null;
    if (moved < 10 && quick) requestPass();
  };

  const onCancel = () => (touchDown = null);

  /* ---- Loop ---- */

  function request() {
    if (!raf && onScreen && visible) raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16;
    last = now;
    if (unsorted) {
      events.sort((a, b) => a.at - b.at);
      unsorted = false;
    }
    while (events.length && events[0].at <= now) events.shift()?.run(now);
    const busy = update(now, dt);
    draw(now);
    if (busy || events.length || running) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  /* Advances everything by dt and says whether anything is still changing. */
  function update(now: number, dt: number) {
    let busy = false;
    const decay = Math.exp(-dt / DECAY_MS);
    for (const g of all) {
      if (g.e === 0) continue;
      g.e *= decay;
      if (g.e < 0.004) g.e = 0;
      else busy = true;
    }

    const approach = (value: number, target: number, ms: number) => {
      const next = value + (target - value) * (1 - Math.exp(-dt / ms));
      if (Math.abs(target - next) < 0.002) return target;
      busy = true;
      return next;
    };
    lamp.level = approach(lamp.level, lamp.target, 160);
    stateFade = approach(stateFade, stateFadeTarget, 120);
    contextFade = approach(contextFade, contextFadeTarget, 120);

    for (const s of slots) {
      s.x = approach(s.x, s.tx, TWEEN_MS);
      s.y = approach(s.y, s.ty, TWEEN_MS);
      s.sx = approach(s.sx, s.tsx, TWEEN_MS);
    }
    positionSlots();

    if (hop) {
      const p = clamp01((now - hop.t0) / hop.dur);
      stateLane = hop.from + (hop.to - hop.from) * easeInOut(p);
      if (p >= 1) {
        stateLane = hop.to;
        stateValues = hop.next;
        writeState();
        for (const g of scene.state) g.e = Math.max(g.e, 0.7);
        hop = null;
      }
      busy = true;
    }
    const laneX = laneAt(stateLane) + (scene.laneWidth - 4 * scene.adv) / 2;
    for (const g of scene.state) g.x = laneX;

    if (flight) busy = true;
    return busy;
  }

  function laneAt(lane: number) {
    const { lanes } = scene;
    const i = Math.min(Math.floor(lane), lanes.length - 1);
    const next = Math.min(i + 1, lanes.length - 1);
    return lanes[i] + (lanes[next] - lanes[i]) * (lane - i);
  }

  /* ---- Drawing ---- */

  let face = -1;
  let tone = -1;
  const flying: Glyph = { text: "", x: 0, y: 0, w: 0, face: SANS, tone: INK, rest: 0.95, peak: 0.95, e: 0, glow: false };

  function alphaOf(g: Glyph) {
    let a = g.rest + (g.peak - g.rest) * easeOut(g.e);
    if (lamp.level > 0 && g.rest > 0) {
      const dx = g.x + g.w / 2 - lamp.x;
      const dy = g.y - 4 - lamp.y;
      const radius = scene.narrow ? 90 : 130;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < radius) {
        const s = 1 - d / radius;
        a += lamp.level * LAMP * s * s * (3 - 2 * s);
      }
    }
    return Math.min(a, g.peak);
  }

  function paint(g: Glyph, alpha: number) {
    if (alpha < 0.008 || !g.text) return;
    if (g.face !== face) {
      face = g.face;
      ctx.font = scene.fonts[face];
    }
    if (g.tone !== tone) {
      tone = g.tone;
      ctx.fillStyle = tones[tone];
    }
    ctx.globalAlpha = alpha;
    if (g.face === LABEL) {
      // Tracked caps, a character at a time, so no canvas letter-spacing support is needed.
      const step = scene.adv + SPACING;
      for (let i = 0; i < g.text.length; i++) ctx.fillText(g.text[i], g.x + i * step, g.y);
    } else {
      ctx.fillText(g.text, g.x, g.y);
    }
  }

  function glow(x: number, y: number, w: number, size: number, alpha: number) {
    if (alpha < 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - 9, y - size - 5, w + 18, size + 13);
  }

  function lightUnder(g: Glyph, fade: number) {
    if (g.glow && g.e >= 0.05 && g.text) glow(g.x, g.y, g.w, scene.sizes[g.face], 0.6 * g.e * g.e * fade);
  }

  function draw(now: number) {
    if (!scene) return;
    face = -1;
    tone = -1;
    ctx.clearRect(0, 0, width, height);

    // Light first, so the text sits on it.
    for (const g of plain) lightUnder(g, 1);
    for (const s of slots) {
      lightUnder(s.word, contextFade);
      lightUnder(s.score, contextFade);
    }
    for (const g of scene.state) lightUnder(g, stateFade);

    for (const g of plain) paint(g, alphaOf(g));
    for (const s of slots) {
      paint(s.word, alphaOf(s.word) * contextFade);
      paint(s.id, alphaOf(s.id) * contextFade);
      paint(s.score, alphaOf(s.score) * contextFade);
    }

    // The state last, over everything: the one thing that moves.
    for (const g of scene.state) paint(g, alphaOf(g) * stateFade);

    if (flight) {
      const p = easeInOut(clamp01((now - flight.t0) / flight.dur));
      const cx = (flight.x0 + flight.x1) / 2;
      const cy = Math.min(flight.y0, flight.y1) - 34;
      const q = 1 - p;
      const x = q * q * flight.x0 + 2 * q * p * cx + p * p * flight.x1;
      const y = q * q * flight.y0 + 2 * q * p * cy + p * p * flight.y1;
      glow(x, y, flight.w, scene.sizes[SANS], 0.45);
      flying.text = flight.text;
      flying.x = x;
      flying.y = y;
      flying.w = flight.w;
      paint(flying, 0.95);
    }
    ctx.globalAlpha = 1;
  }

  /* ---- Lifecycle ---- */

  const resizeObserver = new ResizeObserver(() => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      rebuild();
    });
  });

  const intersection = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) {
        stop();
        settle();
        draw(performance.now());
        return;
      }
      // Touch screens have no hover: run one pass the first time the field is well in view.
      if (entry.intersectionRatio >= 0.5 && coarse.matches && motion && !autoPlayed) {
        autoPlayed = true;
        events.push({ at: performance.now() + 450, run: () => requestPass() });
        unsorted = true;
      }
      request();
    },
    { threshold: [0, 0.5] },
  );

  const onVisibility = () => {
    visible = !document.hidden;
    if (!visible) {
      stop();
      settle();
      draw(performance.now());
    } else request();
  };

  const onMotion = () => {
    motion = !reduced.matches;
    if (!motion) {
      stop();
      settle();
      lamp.level = lamp.target = 0;
      draw(performance.now());
    }
  };

  const onFonts = () => {
    forgetMeasurements();
    rebuild(true);
  };

  rebuild(true);
  resizeObserver.observe(stage);
  intersection.observe(stage);
  stage.addEventListener("pointerenter", onEnter);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);
  document.addEventListener("visibilitychange", onVisibility);
  reduced.addEventListener("change", onMotion);
  document.fonts?.addEventListener?.("loadingdone", onFonts);
  onReady();

  return () => {
    stop();
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    window.clearTimeout(dwell);
    resizeObserver.disconnect();
    intersection.disconnect();
    stage.removeEventListener("pointerenter", onEnter);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    stage.removeEventListener("pointerdown", onDown);
    stage.removeEventListener("pointerup", onUp);
    stage.removeEventListener("pointercancel", onCancel);
    document.removeEventListener("visibilitychange", onVisibility);
    reduced.removeEventListener("change", onMotion);
    document.fonts?.removeEventListener?.("loadingdone", onFonts);
  };
}
