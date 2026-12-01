import { Color, ColorManagement, LinearSRGBColorSpace, PerspectiveCamera, Plane, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { readPalette } from "./colours";
import { createPost } from "./crt";
import { makeKit, type Kit, type Tier } from "./kit";
import type { Beat, Built, CameraRig, Phase, Pointer, SceneDef } from "./types";

/* The sensing engine: one WebGL canvas, one scene, the CRT pass. Everything that imports three is reached from
   here, and this file is reached only by a dynamic import from a component's effect, so three is one lazy chunk
   that no other route loads.

   Rules it keeps (DESIGN.md, "Signal treatment"):
   - it creates and removes its own <canvas> (a canvas whose context was lost hands back the same dead context);
   - it animates only while on screen and the tab is visible, and stops if reduced motion is switched on;
   - on context loss it stops and the poster underneath shows again; on restore it carries on;
   - the backing store is sized once per resize from a pixel budget, and the quality tier is chosen once. */

export type EngineOptions = {
  /** The element the canvas fills. Its size drives the canvas; the poster sits underneath in the same element. */
  stage: HTMLElement;
  /** The element that receives the pointer (defaults to the stage). */
  input?: HTMLElement;
  scene: SceneDef;
  /** Where the camera's target sits on screen, as fractions of width and height, for a given aspect ratio. */
  frame?: (aspect: number) => { x: number; y: number };
  /** Poster mode: render a still at this phase's midpoint (the alert, for posters) and do not animate. */
  freeze?: Phase;
  onReady?: () => void;
  onPhase?: (phase: Phase) => void;
  /** Called when the canvas stops showing (context lost, reduced motion switched on). */
  onHidden?: () => void;
  /** Drag to orbit (yaw and pitch, clamped, no zoom); otherwise the camera only leans toward the pointer. */
  orbit?: boolean;
  /** Elements with data-anchor="<id>" inside this container are moved over the scene's anchors every frame. */
  labels?: HTMLElement;
};

export type Engine = {
  dispose(): void;
  /** Replaces the scene: the old one's GPU resources go, the new one starts at the beginning of its quiet. */
  setScene(def: SceneDef): void;
  setPaused(paused: boolean): void;
  /** Turns the view round the vertical axis by this many radians, smoothly. */
  rotate(delta: number): void;
  resetView(): void;
};

const DEFAULT_DURATIONS: Record<Phase, number> = { quiet: 5.5, event: 1.8, alert: 2.8, settle: 1.9 };
const ORDER: Phase[] = ["quiet", "event", "alert", "settle"];

function chooseTier(): Tier {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return coarse || memory < 4 || cores <= 4 ? "low" : "high";
}

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Seconds to a beat: which phase, how far through it, and the event and alert envelopes. */
export function createTimeline(durations?: Partial<Record<Phase, number>>) {
  const d = { ...DEFAULT_DURATIONS, ...durations };
  const loopLength = ORDER.reduce((sum, phase) => sum + d[phase], 0);
  return {
    loopLength,
    /** The time at the middle of a phase in the first loop. */
    midpoint(phase: Phase) {
      let t = 0;
      for (const p of ORDER) {
        if (p === phase) return t + d[p] / 2;
        t += d[p];
      }
      return 0;
    },
    at(time: number, dt: number): Beat {
      const loop = Math.floor(time / loopLength);
      const start = loop * loopLength;
      const starts = {} as Record<Phase, number>;
      let t = start;
      for (const p of ORDER) {
        starts[p] = t;
        t += d[p];
      }
      const local = time - start;
      let phase: Phase = "quiet";
      let edge = 0;
      for (const p of ORDER) {
        if (local < edge + d[p]) {
          phase = p;
          break;
        }
        edge += d[p];
      }
      const p = Math.min(1, (local - edge) / d[phase]);
      let event = 0;
      let alert = 0;
      if (phase === "event") event = smooth(p / 0.35);
      if (phase === "alert") {
        event = 1;
        alert = smooth(p / 0.3);
      }
      if (phase === "settle") {
        event = 1 - smooth(p / 0.8);
        alert = 1 - smooth(p / 0.6);
      }
      return { time, dt, phase, p, event, alert, loop, starts };
    },
  };
}

export async function createEngine(options: EngineOptions): Promise<Engine | null> {
  const { stage, freeze } = options;
  const input = options.input ?? stage;
  const frameAt = options.frame ?? (() => ({ x: 0.5, y: 0.5 }));

  ColorManagement.enabled = false;

  const canvas = document.createElement("canvas");
  canvas.className = "gl-canvas";
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: Boolean(freeze) });
  } catch {
    canvas.remove();
    return null;
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  // ?gl-info exposes the renderer's resource counts on the canvas, for the checks that scenes free what they use.
  if (new URLSearchParams(window.location.search).has("gl-info")) {
    Object.defineProperty(canvas, "glInfo", { get: () => ({ ...renderer.info.memory, programs: renderer.info.programs?.length ?? 0 }) });
  }

  const palette = readPalette();
  const tier = freeze ? "high" : chooseTier();
  const post = createPost(renderer, palette, tier);
  renderer.setClearColor(new Color().setRGB(...palette.night), 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 200);
  const target = new Vector3();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- the current scene ---------- */

  let def = options.scene;
  let kit: Kit;
  let built: Built;
  let timeline = createTimeline(def.durations);
  let rig: CameraRig = def.camera;
  let ratio = 1;
  let labels = new Map<string, HTMLElement>();

  function mount(next: SceneDef) {
    const nextKit = makeKit(palette, tier);
    let nextBuilt: Built;
    try {
      nextBuilt = next.build(nextKit);
    } catch (error) {
      nextKit.scope.dispose();
      throw error;
    }
    if (built) scene.remove(built.root);
    kit?.scope.dispose();
    def = next;
    kit = nextKit;
    built = nextBuilt;
    kit.shared.uPx.value = ratio;
    scene.add(built.root);
    timeline = createTimeline(def.durations);
    rig = def.camera;
    target.set(...(rig.target ?? [0, 0, 0]));
    camera.fov = rig.fov ?? 34;
    camera.updateProjectionMatrix();
    labels = new Map();
    options.labels?.querySelectorAll<HTMLElement>("[data-anchor]").forEach((el) => {
      if (el.dataset.anchor) labels.set(el.dataset.anchor, el);
    });
  }
  try {
    mount(def);
  } catch (error) {
    post.dispose();
    renderer.dispose();
    canvas.remove();
    throw error;
  }

  /* ---------- size ---------- */

  let width = 0;
  let height = 0;
  const budget = tier === "high" ? 2.4e6 : 1.1e6;

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === width && h === height) return false;
    width = w;
    height = h;
    ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    const size = renderer.getDrawingBufferSize(new Vector2());
    post.setSize(size.x, size.y, ratio);
    kit.shared.uPx.value = ratio;
    camera.aspect = w / h;
    const at = frameAt(w / h);
    // Shift the picture so the target lands at (at.x, at.y) of the canvas rather than its centre.
    camera.setViewOffset(w, h, -(at.x - 0.5) * w, (0.5 - at.y) * h, w, h);
    camera.updateProjectionMatrix();
    return true;
  }

  /* ---------- pointer: lean, disturb, orbit ---------- */

  const pointer: Pointer = { active: false, x: 0, z: 0, moved: 0 };
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  const view = { yaw: 0, pitch: 0, tyaw: 0, tpitch: 0 };
  const ray = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const ndc = new Vector2();
  const hit = new Vector3();
  let lastHit: Vector3 | null = null;
  let drag: { id: number; x: number; y: number } | null = null;

  const clampView = () => {
    view.tyaw = Math.max(-1.4, Math.min(1.4, view.tyaw));
    view.tpitch = Math.max(0.12 - rig.pitch, Math.min(1.15 - rig.pitch, view.tpitch));
  };

  function onPointerMove(event: PointerEvent) {
    if (drag && event.pointerId === drag.id) {
      view.tyaw -= (event.clientX - drag.x) * 0.006;
      view.tpitch += (event.clientY - drag.y) * 0.004;
      drag.x = event.clientX;
      drag.y = event.clientY;
      clampView();
      wake();
      return;
    }
    if (event.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    const fx = (event.clientX - rect.left) / rect.width;
    const fy = (event.clientY - rect.top) / rect.height;
    if (!options.orbit) {
      parallax.tx = fx * 2 - 1;
      parallax.ty = fy * 2 - 1;
    }
    ndc.set(fx * 2 - 1, -(fy * 2 - 1));
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(ground, hit)) {
      const local = built.root.worldToLocal(hit.clone());
      pointer.active = true;
      pointer.x = local.x;
      pointer.z = local.z;
      if (lastHit) pointer.moved += lastHit.distanceTo(local);
      lastHit = local;
    }
  }
  function onPointerLeave() {
    pointer.active = false;
    parallax.tx = 0;
    parallax.ty = 0;
    lastHit = null;
  }
  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    input.setPointerCapture?.(event.pointerId);
    input.dataset.dragging = "true";
  }
  function onPointerUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    delete input.dataset.dragging;
  }
  if (!freeze) {
    input.addEventListener("pointermove", onPointerMove);
    input.addEventListener("pointerleave", onPointerLeave);
    if (options.orbit) {
      input.addEventListener("pointerdown", onPointerDown);
      input.addEventListener("pointerup", onPointerUp);
      input.addEventListener("pointercancel", onPointerUp);
    }
  }

  /* ---------- frame ---------- */

  const offset = new Vector3();
  const projected = new Vector3();
  let clock = freeze ? timeline.midpoint(freeze) : 0;
  let phase: Phase | null = null;
  let ready = false;
  let paused = false;

  function placeLabels(beat: Beat) {
    if (!built.anchors || labels.size === 0) return;
    for (const anchor of built.anchors) {
      const el = labels.get(anchor.id);
      if (!el) continue;
      if (anchor.at instanceof Vector3) projected.copy(anchor.at).applyMatrix4(built.root.matrixWorld);
      else anchor.at.getWorldPosition(projected);
      projected.project(camera);
      const shown = (anchor.show === "always" || anchor.show.includes(beat.phase)) && projected.z < 1;
      el.dataset.visible = shown ? "true" : "false";
      el.style.transform = `translate(${((projected.x + 1) / 2) * width}px, ${((1 - projected.y) / 2) * height}px)`;
    }
  }

  function draw(dt: number) {
    const beat = timeline.at(clock, dt);
    if (beat.phase !== phase) {
      phase = beat.phase;
      options.onPhase?.(phase);
    }
    kit.shared.uTime.value = clock;
    kit.shared.uEvent.value = beat.event;
    kit.shared.uAlert.value = beat.alert;

    const k = Math.min(1, (dt || 1 / 60) * 3);
    parallax.x += (parallax.tx - parallax.x) * k;
    parallax.y += (parallax.ty - parallax.y) * k;
    const v = Math.min(1, (dt || 1 / 60) * 8);
    view.yaw += (view.tyaw - view.yaw) * v;
    view.pitch += (view.tpitch - view.pitch) * v;
    const yaw = rig.yaw + view.yaw + parallax.x * 0.1;
    const pitch = rig.pitch + view.pitch + parallax.y * 0.04;
    // Tall screens see less across, so the camera stands back a little to keep the scene's width.
    const distance = rig.distance * (camera.aspect < 0.9 ? 1.3 : 1);
    offset.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance);
    camera.position.copy(target).add(offset);
    camera.lookAt(target);

    built.update(beat, pointer);
    pointer.moved = 0;
    built.root.updateMatrixWorld();
    post.render(scene, camera, { time: clock, event: beat.event, alert: beat.alert, motion: !freeze });
    placeLabels(beat);
    if (!ready) {
      ready = true;
      options.onReady?.();
    }
  }

  let raf = 0;
  let last = 0;
  let onScreen = true;
  let lost = false;

  const settling = () => Boolean(drag) || Math.abs(view.tyaw - view.yaw) > 1e-3 || Math.abs(view.tpitch - view.pitch) > 1e-3;
  const shouldRun = () => !freeze && onScreen && !document.hidden && !lost && !reduced.matches && (!paused || settling());

  function tick(now: number) {
    raf = 0;
    if (!shouldRun()) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!paused) clock += dt;
    draw(paused ? 0 : dt);
    raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (raf || !shouldRun()) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  let resizeQueued = 0;
  const resizer = new ResizeObserver(() => {
    if (resizeQueued) return;
    resizeQueued = requestAnimationFrame(() => {
      resizeQueued = 0;
      if (resize() && !lost && (freeze || !raf)) draw(0);
    });
  });
  resizer.observe(stage);

  const visible = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    wake();
  });
  visible.observe(stage);

  const onVisibility = () => wake();
  document.addEventListener("visibilitychange", onVisibility);

  const onMotion = () => {
    if (reduced.matches) {
      canvas.classList.remove("is-live");
      options.onHidden?.();
    } else {
      canvas.classList.add("is-live");
      wake();
    }
  };
  reduced.addEventListener("change", onMotion);

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    canvas.classList.remove("is-live");
    options.onHidden?.();
  };
  const onRestored = () => {
    lost = false;
    width = 0;
    height = 0;
    resize();
    canvas.classList.add("is-live");
    draw(0);
    wake();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  resize();
  draw(0);
  canvas.classList.add("is-live");
  wake();

  return {
    setScene(next: SceneDef) {
      mount(next);
      clock = freeze ? timeline.midpoint(freeze) : 0;
      phase = null;
      view.yaw = view.tyaw = 0;
      view.pitch = view.tpitch = 0;
      if (!lost) draw(0);
      wake();
    },
    setPaused(next: boolean) {
      paused = next;
      wake();
    },
    rotate(delta: number) {
      view.tyaw += delta;
      clampView();
      wake();
    },
    resetView() {
      view.tyaw = 0;
      view.tpitch = 0;
      wake();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      if (resizeQueued) cancelAnimationFrame(resizeQueued);
      raf = 0;
      resizer.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotion);
      input.removeEventListener("pointermove", onPointerMove);
      input.removeEventListener("pointerleave", onPointerLeave);
      input.removeEventListener("pointerdown", onPointerDown);
      input.removeEventListener("pointerup", onPointerUp);
      input.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      kit.scope.dispose();
      post.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
