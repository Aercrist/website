import { clearCache } from "@chenglou/pretext";
import { hybridScene } from "./hybrid";
import { makeKit, tone, type Colours, type Kit, type RGB, type Scene } from "./kit";
import { llmScene } from "./llm";
import { ssmScene } from "./ssm";

/* The chip plates: three figures in the landing story, one for each family of model we build silicon around.
   Each is a small true simulation drawn in type on a canvas: a state-space channel (./ssm.ts), a hybrid of
   recurrent and attention layers (./hybrid.ts) and a mixture-of-experts LLM on its package (./llm.ts).

   This file is the runtime they share. A plate rests on a complete still. When it is half in view it plays one
   pass, rests, and plays again for as long as it stays in view; off-screen, in a hidden tab or under reduced
   motion it draws nothing but the still. */

export type PlateKind = "ssm" | "hybrid" | "llm";

type Options = { kind: PlateKind; stage: HTMLElement; canvas: HTMLCanvasElement; onReady: () => void };

const SCENES: Record<PlateKind, (k: Kit) => Scene> = { ssm: ssmScene, hybrid: hybridScene, llm: llmScene };

const FADE = 260; // out of the rest frame, into the first frame of a pass
const REST = 2800;
const FIRST = 450;

function readFamilies() {
  const root = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
  return {
    mono: `${read("--font-ibm-mono", '"IBM Plex Mono"')}, ui-monospace, monospace`,
    sans: `${read("--font-ibm-sans", '"IBM Plex Sans"')}, ui-sans-serif, sans-serif`,
  };
}

/* The tokens are oklch: paint one into a pixel and read it back as sRGB. */
function resolveColours(): Colours {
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
    focus: read("--color-focus", "#00704a"),
    accent: read("--color-accent", "#00be75"),
    rule: read("--color-rule", "#cfdcd7"),
    paper2: read("--color-paper-2", "#e6f6f1"),
    surface: read("--color-surface", "#fafefd"),
  };
}

export async function createPlate({ kind, stage, canvas, onReady }: Options): Promise<() => void> {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const families = readFamilies();
  if (document.fonts?.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load(`400 11px ${families.mono}`, "0123456789 ·×−.aehlmw").catch(() => undefined),
        document.fonts.load(`300 13px ${families.sans}`, "The token moves weights").catch(() => undefined),
      ]),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]);
  }
  const colours = resolveColours();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let scene: Scene | null = null;
  let W = 0;
  let H = 0;
  let ratio = 0;
  let frame = 0;
  let timer = 0;
  let visible = false;
  let passStart = -1; // -1: at rest
  let disposed = false;

  const build = (force = false) => {
    const width = Math.round(stage.getBoundingClientRect().width);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!width || (!force && width === W && dpr === ratio)) return;
    W = width;
    ratio = dpr;
    scene = SCENES[kind](makeKit(W, colours, families));
    H = Math.ceil(scene.height);
    stage.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  const draw = (t: number, veil = 0) => {
    if (!scene) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    scene.draw(ctx, t);
    if (veil > 0) {
      ctx.fillStyle = tone(colours.surface, veil);
      ctx.fillRect(0, 0, W, H);
    }
  };
  const still = () => {
    if (scene) draw(scene.duration);
  };

  const running = () => visible && !reduced.matches && !document.hidden && !disposed;

  const stop = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    frame = 0;
    timer = 0;
    passStart = -1;
    still();
  };

  const loop = (now: number) => {
    frame = 0;
    if (!scene || !running()) return stop();
    if (passStart < 0) passStart = now;
    const t = now - passStart;
    if (t < FADE) draw(scene.duration, t / FADE);
    else if (t < FADE * 2) draw(0, 1 - (t - FADE) / FADE);
    else if (t - FADE * 2 < scene.duration) draw(t - FADE * 2);
    else {
      passStart = -1;
      still();
      timer = window.setTimeout(kick, REST);
      return;
    }
    frame = requestAnimationFrame(loop);
  };
  function kick() {
    timer = 0;
    if (!frame && running()) frame = requestAnimationFrame(loop);
  }
  const wake = () => {
    if (running() && !frame && !timer) timer = window.setTimeout(kick, FIRST);
    else if (!running()) stop();
  };

  build(true);
  still();
  onReady();

  let resizeFrame = 0;
  const resize = new ResizeObserver(() => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      const before = W;
      build();
      if (W !== before && passStart < 0) still();
    });
  });
  resize.observe(stage);

  const seen = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5);
      wake();
    },
    { threshold: [0, 0.5, 1] },
  );
  seen.observe(stage);

  const onFonts = () => {
    clearCache();
    build(true);
    if (passStart < 0) still();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);
  reduced.addEventListener("change", wake);
  document.addEventListener("visibilitychange", wake);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizeFrame);
    window.clearTimeout(timer);
    resize.disconnect();
    seen.disconnect();
    document.fonts?.removeEventListener?.("loadingdone", onFonts);
    reduced.removeEventListener("change", wake);
    document.removeEventListener("visibilitychange", wake);
  };
}
