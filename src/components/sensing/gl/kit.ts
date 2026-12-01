import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
  Vector4,
  type IUniform,
  type Material,
  type Texture,
} from "three";
import type { Palette, RGB } from "./colours";

/* The parts every sensing scene is drawn from, ported from the Ternary Bonsai presentation
   (public/presentations/ternary-bonsai-27b/index.html: holo 275, segs and lineMat 291, points 293, circuitTex 305,
   makeDie 311, makeRing 342) and typed.

   Everything a part creates is registered in the kit's scope, and the engine disposes the scope when the scene
   goes, so a scene never frees anything itself. Colours that mean an event or an alert come only through the
   shared uEvent and uAlert uniforms, which the engine holds at zero in a quiet frame: a scene cannot show amber or
   magenta while nothing is happening. Particles move in their vertex shaders from time and a seed; nothing
   uploads buffers per frame. */

export type Tier = "high" | "low";

type Disposable = { dispose(): void };

export class Scope {
  private items: Disposable[] = [];
  track<T extends Disposable>(item: T): T {
    this.items.push(item);
    return item;
  }
  dispose() {
    for (const item of this.items.splice(0)) item.dispose();
  }
}

export type Shared = {
  uTime: IUniform<number>;
  /** Backing pixels per CSS pixel. */
  uPx: IUniform<number>;
  uEvent: IUniform<number>;
  uAlert: IUniform<number>;
  uAmber: IUniform<Vector3>;
  uMagenta: IUniform<Vector3>;
};

export type Kit = ReturnType<typeof makeKit>;

const v3 = (c: RGB) => new Vector3(c[0], c[1], c[2]);
const col = (c: RGB) => new Color().setRGB(c[0], c[1], c[2]);

/** A small seeded generator (mulberry32), so scenes and posters are reproducible. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Colour that answers the scene's state: the quiet colour, pulled toward amber by the event and toward magenta by
   the alert, each by its weight; then gated, so a part that should exist only during the event or the alert has
   no alpha at all while quiet. */
const SIGNAL = /* glsl */ `
uniform vec3 uQuiet, uAmber, uMagenta;
uniform float uEvent, uAlert, uWE, uWA, uGate, uOpacity;
vec3 signalColour() { return mix(mix(uQuiet, uAmber, uEvent * uWE), uMagenta, uAlert * uWA); }
float signalGate() { return uOpacity * (uGate < .5 ? 1. : uGate < 1.5 ? uEvent : uAlert); }
`;

export type SignalOptions = {
  /** The colour while quiet. */
  quiet: RGB;
  /** How far the event pulls it toward amber, 0 to 1. */
  event?: number;
  /** How far the alert pulls it toward magenta, 0 to 1. */
  alert?: number;
  /** "event" or "alert": the part is invisible outside that state. */
  gate?: "none" | "event" | "alert";
  opacity?: number;
};

export function makeKit(palette: Palette, tier: Tier) {
  const scope = new Scope();
  const shared: Shared = {
    uTime: { value: 0 },
    uPx: { value: 1 },
    uEvent: { value: 0 },
    uAlert: { value: 0 },
    uAmber: { value: v3(palette.amber) },
    uMagenta: { value: v3(palette.magenta) },
  };

  const geo = <T extends BufferGeometry>(g: T) => scope.track(g);
  const mat = <T extends Material>(m: T) => scope.track(m);
  const tex = <T extends Texture>(t: T) => scope.track(t);

  function signalUniforms(o: SignalOptions) {
    return {
      uQuiet: { value: v3(o.quiet) },
      uAmber: shared.uAmber,
      uMagenta: shared.uMagenta,
      uEvent: shared.uEvent,
      uAlert: shared.uAlert,
      uWE: { value: o.event ?? 0 },
      uWA: { value: o.alert ?? 0 },
      uGate: { value: o.gate === "event" ? 1 : o.gate === "alert" ? 2 : 0 },
      uOpacity: { value: o.opacity ?? 1 },
      uTime: shared.uTime,
    };
  }

  /* Lines in signal colour. aT runs 0 to 1 along each line; uDraw reveals it up to that point and uDash, when
     above zero, breaks it into dashes that travel toward the end. */
  function signalLine(positions: number[], o: SignalOptions & { strip?: boolean; dash?: number; params?: number[] }) {
    const g = geo(new BufferGeometry());
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const count = positions.length / 3;
    const t = o.params ?? Array.from({ length: count }, (_, i) => (count > 1 ? i / (count - 1) : 0));
    g.setAttribute("aT", new Float32BufferAttribute(t, 1));
    const m = mat(
      new ShaderMaterial({
        uniforms: { ...signalUniforms(o), uDraw: { value: 1 }, uDash: { value: o.dash ?? 0 } },
        vertexShader: /* glsl */ `attribute float aT; varying float vT;
          void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `${SIGNAL} uniform float uDraw, uDash, uTime; varying float vT;
          void main(){
            if (vT > uDraw) discard;
            float dash = uDash > 0. ? step(.45, fract(vT * uDash - uTime * 1.6)) : 1.;
            gl_FragColor = vec4(signalColour(), signalGate() * dash);
          }`,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    const line = o.strip ? new Line(g, m) : new LineSegments(g, m);
    line.frustumCulled = false;
    return { object: line, material: m };
  }

  /** The presentation's hologram surface: lit edges, scanlines, additive. */
  function holo(c: RGB, o: { opacity?: number; edge?: number; scan?: number; width?: number; base?: number } = {}) {
    return mat(
      new ShaderMaterial({
        uniforms: {
          uC: { value: v3(c) },
          uO: { value: o.opacity ?? 1 },
          uE: { value: o.edge ?? 1 },
          uS: { value: o.scan ?? 0.3 },
          uF: { value: o.width ?? 0.08 },
          uB: { value: o.base ?? 0.35 },
        },
        vertexShader: /* glsl */ `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `varying vec2 vU; uniform vec3 uC; uniform float uO, uE, uS, uF, uB;
          void main(){
            vec2 e = min(vU, 1. - vU);
            float ed = 1. - smoothstep(0., uF, min(e.x, e.y));
            float sc = .6 + .4 * sin(gl_FragCoord.y * 1.7);
            gl_FragColor = vec4(uC * (uB + uS * sc) + uC * ed * uE, uO * (.6 + .4 * ed));
          }`,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
  }

  function lineMat(c: RGB, opacity = 1) {
    return mat(new LineBasicMaterial({ color: col(c), transparent: true, opacity, blending: AdditiveBlending, depthWrite: false }));
  }

  function segs(positions: number[], c: RGB, opacity = 1) {
    const g = geo(new BufferGeometry());
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return new LineSegments(g, lineMat(c, opacity));
  }

  function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d");
    if (c) draw(c, w, h);
    const t = tex(new CanvasTexture(canvas));
    t.anisotropy = 4;
    return t;
  }

  const hex = (c: RGB, k = 1) =>
    `rgb(${Math.round(c[0] * 255 * k)},${Math.round(c[1] * 255 * k)},${Math.round(c[2] * 255 * k)})`;

  let circuit: CanvasTexture | null = null;
  /** Traces on a die, after the presentation's circuitTex, in the brand greens. */
  function circuitTex() {
    if (circuit) return circuit;
    circuit = canvasTexture(256, 256, (c, w, h) => {
      const rnd = seeded(21);
      c.fillStyle = hex(palette.night3);
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        let x = Math.floor(rnd() * 16) * 16 + 8;
        let y = Math.floor(rnd() * 16) * 16 + 8;
        c.strokeStyle = rnd() < 0.18 ? hex(palette.teal) : hex(palette.green, 0.7);
        c.lineWidth = rnd() < 0.3 ? 3 : 1.6;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          if (rnd() < 0.5) x += (rnd() < 0.5 ? -1 : 1) * 16 * (1 + Math.floor(rnd() * 4));
          else y += (rnd() < 0.5 ? -1 : 1) * 16 * (1 + Math.floor(rnd() * 4));
          c.lineTo(x, y);
        }
        c.stroke();
        c.fillStyle = hex(palette.green);
        c.beginPath();
        c.arc(x, y, 3, 0, 7);
        c.fill();
      }
      c.strokeStyle = hex(palette.green);
      c.lineWidth = 4;
      c.strokeRect(2, 2, w - 4, h - 4);
    });
    return circuit;
  }

  let glowTex: CanvasTexture | null = null;
  function glow() {
    glowTex ??= canvasTexture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.35, "rgba(255,255,255,.35)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    return glowTex;
  }

  /** A soft glow on the ground or facing up, in signal colour. */
  function glowPlane(size: number, o: SignalOptions) {
    const m = mat(
      new ShaderMaterial({
        uniforms: { ...signalUniforms(o), map: { value: glow() } },
        vertexShader: /* glsl */ `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `${SIGNAL} uniform sampler2D map; varying vec2 vU;
          void main(){ float a = texture2D(map, vU).a; gl_FragColor = vec4(signalColour(), a * signalGate()); }`,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    const mesh = new Mesh(geo(new PlaneGeometry(size, size)), m);
    mesh.rotation.x = -Math.PI / 2;
    return { object: mesh, material: m };
  }

  /* ---------- terrain: a dithered point field ---------- */

  const RIPPLES = 6;

  /** Ground as a surface drawn in an ordered (Bayer) dither, like a photograph on a CRT: brightness reads as the
      density of lit cells. It swells gently over time and ripples run across it from points the scene chooses
      (teal, or amber gated by the event). */
  function terrain(o: { width: number; depth: number; segments: number; relief?: number; cell?: number; clear?: [number, number, number] }) {
    const cols = o.segments;
    const rows = Math.max(2, Math.round((o.segments * o.depth) / o.width));
    const g = geo(new PlaneGeometry(o.width, o.depth, cols, rows));
    g.rotateX(-Math.PI / 2);
    const ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -1e3, 0));
    const kinds = new Float32Array(RIPPLES);
    const m = mat(
      new ShaderMaterial({
        uniforms: {
          uTime: shared.uTime,
          uPx: shared.uPx,
          uEvent: shared.uEvent,
          uAmber: shared.uAmber,
          uRelief: { value: o.relief ?? 1 },
          uCell: { value: o.cell ?? 2 },
          uClear: { value: o.clear ?? [0, 0, 0] },
          uHalf: { value: [o.width / 2, o.depth / 2] },
          uRip: { value: ripples },
          uKind: { value: kinds },
          uDeep: { value: v3(palette.deep) },
          uGreen: { value: v3(palette.green) },
          uTeal: { value: v3(palette.teal) },
        },
        vertexShader: /* glsl */ `
          uniform float uTime, uRelief, uEvent;
          uniform vec2 uHalf;
          uniform vec3 uClear;
          uniform vec4 uRip[${RIPPLES}];
          uniform float uKind[${RIPPLES}];
          uniform vec3 uDeep, uGreen, uTeal, uAmber;
          varying vec3 vC; varying float vL;
          float swell(vec2 p, float t){
            return (.3 * sin(p.x * .31 + t * .21) * cos(p.y * .37 - t * .16)
                 + .14 * sin(p.x * .83 - p.y * .57 + t * .33)
                 + .06 * sin(p.x * 2.1 + p.y * 1.7 + t * .6)) * uRelief;
          }
          vec3 ripple(vec2 p){
            vec3 r3 = vec3(0.); // height, teal, amber
            for (int i = 0; i < ${RIPPLES}; i++) {
              vec4 r = uRip[i];
              float age = uTime - r.z;
              if (age < 0. || age > 4.5) continue;
              float d = distance(p, r.xy);
              float band = exp(-pow((d - age * 3.4) * 1.4, 2.)) * r.w * (1. - age / 4.5);
              r3.x += band * .3;
              if (uKind[i] > .5) r3.z += band * uEvent; else r3.y += band;
            }
            return r3;
          }
          float height(vec2 p){ return swell(p, uTime) + ripple(p).x; }
          void main(){
            vec3 p = position;
            vec3 r = ripple(p.xz);
            float h = swell(p.xz, uTime) + r.x;
            float e = .12;
            vec3 n = normalize(vec3(height(p.xz - vec2(e, 0.)) - height(p.xz + vec2(e, 0.)), 2. * e,
                                    height(p.xz - vec2(0., e)) - height(p.xz + vec2(0., e))));
            p.y += h;
            float light = clamp(dot(n, normalize(vec3(-.5, .75, .4))), 0., 1.);
            vec2 q = abs(p.xz) / uHalf;
            float fade = 1. - smoothstep(.35, 1., max(q.x, q.y));
            // A clearing round the node, so the chip reads against the ground.
            fade *= uClear.z > 0. ? .25 + .75 * smoothstep(uClear.z * .6, uClear.z * 1.6, distance(p.xz, uClear.xy)) : 1.;
            float lum = (.05 + .5 * pow(light, 4.) + .14 * smoothstep(-.1, .55, h)) * fade;
            lum += (r.y * .75 + r.z * .95) * fade;
            vec3 c = mix(uDeep, uGreen, smoothstep(.2, .8, lum));
            c = mix(c, uTeal, clamp(r.y * 1.2, 0., 1.));
            c = mix(c, uAmber, clamp(r.z * 1.3, 0., 1.));
            vC = c;
            vL = lum;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uCell, uPx;
          varying vec3 vC; varying float vL;
          #define B2(a) fract(dot(floor(a), vec2(.5, floor(a).y * .75)))
          #define B4(a) (B2(.5 * (a)) * .25 + B2(a))
          #define B8(a) (B4(.5 * (a)) * .25 + B2(a))
          void main(){
            float cell = max(1., floor(uCell * uPx + .5));
            float th = B8(gl_FragCoord.xy / cell);
            float on = step(th, vL);
            gl_FragColor = vec4(vC * (.08 + on * .72), .06 + on * .74);
          }`,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    const mesh = new Mesh(g, m);
    mesh.frustumCulled = false;
    return {
      object: mesh,
      /** Sets ripple slot `slot` (0–5) to start at `start` seconds from (x, z). Amber ripples show only during an event. */
      ripple(slot: number, x: number, z: number, start: number, strength: number, kind: "teal" | "amber") {
        ripples[slot].set(x, z, start, strength);
        kinds[slot] = kind === "amber" ? 1 : 0;
      },
    };
  }

  /* ---------- node: the sensor chip ---------- */

  /** The sensing node: a die on a carrier, with pins, an eye that glows and a short antenna that alerts leave from. */
  function node() {
    const group = new Group();
    const carrier = new BoxGeometry(1.7, 0.06, 1.7);
    group.add(new Mesh(geo(carrier), holo(palette.deep, { opacity: 0.55, edge: 0.7, base: 0.08, scan: 0.1, width: 0.03 })));
    const edges = new LineSegments(geo(new EdgesGeometry(carrier)), lineMat(palette.teal, 0.7));
    group.add(edges);

    const die = new Group();
    die.position.y = 0.1;
    const dieBox = new BoxGeometry(0.95, 0.14, 0.95);
    die.add(new Mesh(geo(dieBox), holo(palette.green, { opacity: 0.5, edge: 0.9, base: 0.06, scan: 0.12, width: 0.05 })));
    die.add(new LineSegments(geo(new EdgesGeometry(dieBox)), lineMat(palette.green, 0.9)));
    const top = new Mesh(
      geo(new PlaneGeometry(0.9, 0.9)),
      mat(new MeshBasicMaterial({ map: circuitTex(), transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false })),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.071;
    die.add(top);
    group.add(die);

    // Pins along the die's four sides.
    const pinGeo = geo(new BoxGeometry(0.035, 0.03, 0.09));
    const pins = new InstancedMesh(pinGeo, mat(new MeshBasicMaterial({ color: col(palette.green) })), 4 * 12);
    const dummy = new Object3D();
    let k = 0;
    for (let s = 0; s < 4; s++) {
      for (let j = 0; j < 12; j++) {
        const t = -0.4 + (j * 0.8) / 11;
        const side = s < 2 ? (s === 0 ? -0.53 : 0.53) : s === 2 ? -0.53 : 0.53;
        dummy.position.set(s < 2 ? side : t, 0.05, s < 2 ? t : side);
        dummy.rotation.y = s < 2 ? Math.PI / 2 : 0;
        dummy.updateMatrix();
        pins.setMatrixAt(k++, dummy.matrix);
      }
    }
    pins.frustumCulled = false;
    group.add(pins);

    // The antenna: alerts leave from its tip.
    const mastTop = new Vector3(0.62, 1.15, -0.62);
    group.add(segs([0.62, 0.03, -0.62, mastTop.x, mastTop.y, mastTop.z], palette.teal, 0.8));
    const tip = glowPlane(0.5, { quiet: palette.teal, alert: 1 });
    tip.object.rotation.x = 0;
    tip.object.position.copy(mastTop);
    group.add(tip.object);

    // The eye: a ring and a glow on the die that brighten when the node notices something.
    const ring: number[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const b = ((i + 1) / 48) * Math.PI * 2;
      ring.push(Math.cos(a) * 0.2, 0.19, Math.sin(a) * 0.2, Math.cos(b) * 0.2, 0.19, Math.sin(b) * 0.2);
    }
    const eye = signalLine(ring, { quiet: palette.teal, event: 0.8, alert: 1 });
    group.add(eye.object);
    const eyeGlow = glowPlane(1.3, { quiet: palette.teal, event: 0.7, alert: 1, opacity: 0.5 });
    eyeGlow.object.position.y = 0.2;
    group.add(eyeGlow.object);

    return {
      group,
      /** Local position of the antenna tip. */
      mastTop,
      update(time: number, attention: number) {
        const breathe = 0.85 + 0.15 * Math.sin(time * 2.1);
        eye.material.uniforms.uOpacity.value = (0.45 + 0.55 * attention) * breathe;
        eyeGlow.material.uniforms.uOpacity.value = (0.25 + 0.6 * attention) * breathe;
        eyeGlow.object.scale.setScalar(0.8 + 0.5 * attention);
        tip.material.uniforms.uOpacity.value = 0.35 + 0.65 * attention;
      },
    };
  }

  /* ---------- pulse: rings leaving the node ---------- */

  /** Rings that leave the node along the ground on a period: teal while listening, magenta when the alert goes. */
  function pulse(o: { count: number; radius: number; period: number }) {
    const group = new Group();
    const circle: number[] = [];
    const N = 96;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const b = ((i + 1) / N) * Math.PI * 2;
      circle.push(Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b));
    }
    const rings = Array.from({ length: o.count }, () => {
      const r = signalLine(circle, { quiet: palette.teal, alert: 1 });
      group.add(r.object);
      return r;
    });
    return {
      object: group,
      update(time: number, strength: number) {
        rings.forEach((ring, i) => {
          const age = (((time / o.period + i / o.count) % 1) + 1) % 1;
          ring.object.scale.setScalar(0.3 + age * o.radius);
          ring.material.uniforms.uOpacity.value = strength * (1 - age) * (1 - age) * 0.9;
        });
      },
    };
  }

  /* ---------- marker: where the event is ---------- */

  /** A reticle on the ground over the event: corner brackets and ticks, shown only during the event and the alert. */
  function marker(size = 1.2) {
    const s = size / 2;
    const b = s * 0.42;
    const p: number[] = [];
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(sx * s, 0, sz * s, sx * (s - b), 0, sz * s);
      p.push(sx * s, 0, sz * s, sx * s, 0, sz * (s - b));
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      p.push(dx * s * 0.25, 0, dz * s * 0.25, dx * s * 0.6, 0, dz * s * 0.6);
    }
    const group = new Group();
    const lines = signalLine(p, { quiet: palette.amber, event: 0, alert: 0.6, gate: "event" });
    group.add(lines.object);
    // A short stalk up from the ground, so the place reads in depth.
    const stalk = signalLine([0, 0, 0, 0, 1.4, 0], { quiet: palette.amber, alert: 0.6, gate: "event", opacity: 0.8 });
    group.add(stalk.object);
    const halo = glowPlane(size * 2.2, { quiet: palette.amber, alert: 0.4, gate: "event", opacity: 0.55 });
    halo.object.position.y = 0.02;
    group.add(halo.object);
    return {
      object: group,
      update(time: number, k: number) {
        lines.object.rotation.y = time * 0.6;
        const grow = 1.6 - 0.6 * Math.min(1, k * 1.4);
        lines.object.scale.setScalar(grow);
        stalk.object.scale.y = k;
      },
    };
  }

  /* ---------- link: from the event to the node ---------- */

  /** An arc from one point to another that draws itself, amber turning magenta, with dashes running along it. */
  function link(segments = 64) {
    const positions = new Float32Array((segments + 1) * 3);
    const g = geo(new BufferGeometry());
    const attr = new BufferAttribute(positions, 3);
    g.setAttribute("position", attr);
    g.setAttribute("aT", new Float32BufferAttribute(Array.from({ length: segments + 1 }, (_, i) => i / segments), 1));
    const made = signalLine([0, 0, 0, 0, 0, 0], { quiet: palette.amber, alert: 1, gate: "event", strip: true, dash: 26 });
    made.object.geometry = g;
    const a = new Vector3();
    const b = new Vector3();
    return {
      object: made.object,
      /** Shapes the arc; call only when the ends move (a geometry upload), not every frame. */
      set(from: Vector3, to: Vector3, lift = 1.6) {
        a.copy(from);
        b.copy(to);
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          positions[i * 3] = a.x + (b.x - a.x) * t;
          positions[i * 3 + 1] = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * lift;
          positions[i * 3 + 2] = a.z + (b.z - a.z) * t;
        }
        attr.needsUpdate = true;
      },
      update(draw: number) {
        made.material.uniforms.uDraw.value = draw;
      },
    };
  }

  /* ---------- beam: the alert leaving ---------- */

  /** A dashed beam straight up from a point, magenta, shown only while the alert is sent. */
  function beam(height = 7) {
    const b = signalLine([0, 0, 0, 0, height, 0], { quiet: palette.magenta, gate: "alert", dash: 9 });
    const group = new Group();
    group.add(b.object);
    const flare = glowPlane(2.2, { quiet: palette.magenta, gate: "alert", opacity: 0.8 });
    flare.object.rotation.x = 0;
    group.add(flare.object);
    return {
      object: group,
      update(k: number) {
        b.material.uniforms.uDraw.value = Math.min(1, k * 1.3);
        flare.object.scale.setScalar(0.6 + 0.6 * k);
      },
    };
  }

  /* ---------- glyphs: the senses ---------- */

  /** Line glyphs for the four kinds of input: sound (arcs), vision (a view cone), heat (rising waves), radio (a
      carrier wave). Faint, teal, and bobbing gently. */
  function glyph(kind: "sound" | "vision" | "heat" | "radio", size = 0.6) {
    const p: number[] = [];
    const s = size;
    const arc = (r: number, a0: number, a1: number, n = 18) => {
      for (let i = 0; i < n; i++) {
        const u = a0 + ((a1 - a0) * i) / n;
        const v = a0 + ((a1 - a0) * (i + 1)) / n;
        p.push(Math.cos(u) * r, Math.sin(u) * r, 0, Math.cos(v) * r, Math.sin(v) * r, 0);
      }
    };
    if (kind === "sound") {
      for (const r of [0.35, 0.65, 0.95]) arc(r * s, -0.7, 0.7);
      p.push(0, -0.12 * s, 0, 0, 0.12 * s, 0);
    } else if (kind === "vision") {
      const d = 1.1 * s;
      const w = 0.45 * s;
      const corners = [
        [d, w, w],
        [d, -w, w],
        [d, -w, -w],
        [d, w, -w],
      ];
      for (let i = 0; i < 4; i++) {
        const [x, y, z] = corners[i];
        const [x2, y2, z2] = corners[(i + 1) % 4];
        p.push(0, 0, 0, x, y, z, x, y, z, x2, y2, z2);
      }
    } else if (kind === "heat") {
      for (const x of [-0.35, 0, 0.35]) {
        for (let i = 0; i < 12; i++) {
          const y0 = (i / 12 - 0.5) * 1.6 * s;
          const y1 = ((i + 1) / 12 - 0.5) * 1.6 * s;
          p.push(x * s + Math.sin(i * 0.9) * 0.08 * s, y0, 0, x * s + Math.sin((i + 1) * 0.9) * 0.08 * s, y1, 0);
        }
      }
    } else {
      for (let i = 0; i < 28; i++) {
        const x0 = (i / 28 - 0.5) * 1.8 * s;
        const x1 = ((i + 1) / 28 - 0.5) * 1.8 * s;
        p.push(x0, Math.sin(i * 0.9) * 0.18 * s, 0, x1, Math.sin((i + 1) * 0.9) * 0.18 * s, 0);
      }
      p.push(-0.9 * s, -0.5 * s, 0, -0.9 * s, 0.3 * s, 0, 0.9 * s, -0.5 * s, 0, 0.9 * s, 0.3 * s, 0);
    }
    const line = signalLine(p, { quiet: palette.teal, opacity: 0.4 });
    return { object: line.object, material: line.material };
  }

  return {
    tier,
    palette,
    scope,
    shared,
    holo,
    lineMat,
    segs,
    signalLine,
    glowPlane,
    circuitTex,
    terrain,
    node,
    pulse,
    marker,
    link,
    beam,
    glyph,
  };
}
