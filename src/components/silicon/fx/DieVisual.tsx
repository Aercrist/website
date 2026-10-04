"use client";

import { useId, type PointerEvent } from "react";

const SHOW_IO_LABELS = true;

const DIE = { x: 250, y: 250, s: 500 };
const RIGHT = DIE.x + DIE.s;
const BOTTOM = DIE.y + DIE.s;

const BLOCKS = [
  { x: 286, y: 286, w: 168, h: 210, hatch: true },
  { x: 470, y: 286, w: 244, h: 118, hatch: false },
  { x: 470, y: 420, w: 118, h: 148, hatch: false },
  { x: 604, y: 420, w: 110, h: 148, hatch: true },
  { x: 286, y: 514, w: 292, h: 92, hatch: false },
  { x: 594, y: 584, w: 120, h: 72, hatch: false },
];

type Trace = { d: string; dim: boolean };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function pads() {
  const items: { x: number; y: number; w: number; h: number }[] = [];
  const n = 14;
  const inset = 28;
  const start = DIE.x + inset;
  const end = RIGHT - inset;
  const step = (end - start) / (n - 1);
  for (let i = 0; i < n; i += 1) {
    const p = start + step * i;
    items.push({ x: p - 5, y: DIE.y + 10, w: 10, h: 7 });
    items.push({ x: p - 5, y: BOTTOM - 17, w: 10, h: 7 });
    items.push({ x: DIE.x + 10, y: p - 5, w: 7, h: 10 });
    items.push({ x: RIGHT - 17, y: p - 5, w: 7, h: 10 });
  }
  return items;
}

const PADS = pads();

function route(points: number[][]): string {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`)
    .join(" ");
}

type Pt = [number, number];

const IN_PAD = { w: 16, h: 12 };
const OUT_PAD = { w: 18, h: 14 };

/* Sensor routes. Each ends on the core square (x = 468 or y = 468). Pads sit on the first point. */
const IO_INPUT_PTS: { id: string; pts: Pt[] }[] = [
  { id: "in-top", pts: [[520.8, 90], [520.8, 468]] },
  { id: "in-high", pts: [[90, 270.8], [492, 270.8], [492, 468]] },
  { id: "in-upper", pts: [[90, 354.2], [340, 354.2], [340, 372], [430, 372], [430, 480], [468, 480]] },
  { id: "in-mid", pts: [[90, 437.5], [390, 437.5], [390, 500], [468, 500]] },
  { id: "in-low", pts: [[90, 504.8], [116, 504.8], [116, 520.8], [468, 520.8]] },
];

function sensorPad(x: number, y: number, w: number, h: number) {
  return { x: x - w / 2, y: y - h / 2, w, h };
}

const IO_INPUTS = IO_INPUT_PTS.map((leg) => ({
  id: leg.id,
  d: route(leg.pts),
  pad: sensorPad(leg.pts[0][0], leg.pts[0][1], IN_PAD.w, IN_PAD.h),
}));

const OUT_PIN = { x: 910, y: 456 };

const IO_OUTPUT = {
  d: route([
    [532, 500],
    [750, 500],
    [860, 500],
    [860, OUT_PIN.y],
    [OUT_PIN.x, OUT_PIN.y],
  ]),
  pad: sensorPad(OUT_PIN.x, OUT_PIN.y, OUT_PAD.w, OUT_PAD.h),
};

function traces(): Trace[] {
  const out: Trace[] = [];
  const perEdge = 12;

  for (let i = 0; i < perEdge; i += 1) {
    const t = (i + 0.5) / perEdge;
    const jog = ((i % 5) - 2) * 16;
    const lane = 64 + (i % 4) * 26;
    const dim = i % 2 === 0;

    const y = DIE.y + t * DIE.s;
    const yOut = clamp(y + jog, 48, 952);
    out.push({
      d: `M 28 ${yOut} H ${lane} V ${y} H ${DIE.x}`,
      dim,
    });

    const yR = DIE.y + ((i + 0.5) / perEdge) * DIE.s;
    const yRout = clamp(yR - jog, 48, 952);
    const laneR = 1000 - lane;
    out.push({
      d: `M 972 ${yRout} H ${laneR} V ${yR} H ${RIGHT}`,
      dim: !dim,
    });

    const x = DIE.x + t * DIE.s;
    const xOut = clamp(x + jog, 48, 952);
    const laneY = 56 + (i % 5) * 18;
    out.push({
      d: `M ${xOut} 28 V ${laneY} H ${x} V ${DIE.y}`,
      dim,
    });

    const xB = DIE.x + ((perEdge - i - 0.5) / perEdge) * DIE.s;
    const xBout = clamp(xB - jog, 48, 952);
    const laneB = 1000 - (52 + (i % 4) * 20);
    out.push({
      d: `M ${xBout} 972 V ${laneB} H ${xB} V ${BOTTOM}`,
      dim: !dim,
    });
  }

  // Corner buses: orthogonal exit, a short 45° run, then orthogonal toward the frame.
  const corners = [
    { x: DIE.x, y: DIE.y, ox: -1, oy: -1 },
    { x: RIGHT, y: DIE.y, ox: 1, oy: -1 },
    { x: DIE.x, y: BOTTOM, ox: -1, oy: 1 },
    { x: RIGHT, y: BOTTOM, ox: 1, oy: 1 },
  ];
  corners.forEach((corner, cornerIndex) => {
    for (let i = 0; i < 3; i += 1) {
      const along = 14 + i * 20;
      const stub = 22 + (i % 2) * 10;
      const diag = 26 + i * 14;
      const tail = 18 + i * 12;
      const sy = corner.y + corner.oy * along;
      const x1 = corner.x + corner.ox * stub;
      const y1 = sy;
      const x2 = x1 + corner.ox * diag;
      const y2 = y1 + corner.oy * diag;
      const y3 = clamp(y2 + corner.oy * tail, 40, 960);
      out.push({
        d: route([
          [corner.x, sy],
          [x1, y1],
          [x2, y2],
          [x2, y3],
        ]),
        dim: (cornerIndex + i) % 2 === 0,
      });
    }
  });

  return out;
}

const TRACES = traces();

function onTilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width - 0.5;
  const py = (event.clientY - rect.top) / rect.height - 0.5;
  event.currentTarget.style.setProperty("--rx", `${(-py * 3.2).toFixed(2)}deg`);
  event.currentTarget.style.setProperty("--ry", `${(px * 3.4).toFixed(2)}deg`);
}

function endTilt(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

export function DieVisual() {
  const rawId = useId().replace(/:/g, "");
  const glowId = `${rawId}-glow`;
  const gridId = `${rawId}-grid`;
  const hatchId = `${rawId}-hatch`;
  const blurId = `${rawId}-blur`;
  const shadowId = `${rawId}-shadow`;
  const fadeId = `${rawId}-fade`;
  const maskId = `${rawId}-mask`;

  return (
    <div className="relative mx-auto h-[22rem] w-full max-w-[24rem] lg:h-full lg:max-w-none" aria-hidden>
      <div className="absolute top-1/2 left-1/2 aspect-square w-full -translate-x-[54%] -translate-y-1/2 lg:w-full lg:max-w-none lg:-translate-x-1/2 lg:-translate-y-[60%]">
        <div className="absolute inset-0 [perspective:1400px] [perspective-origin:50%_42%] [transform-style:preserve-3d]">
          <div className="si-die-pose absolute inset-[7%]">
            <div
              className="si-tilt relative h-full w-full"
              onPointerMove={onTilt}
              onPointerLeave={endTilt}
            >
              <div
                className="pointer-events-none absolute"
                style={{
                  left: "19%",
                  top: "24.5%",
                  width: "62%",
                  height: "62%",
                  transform: "translateZ(-40px)",
                  background:
                    "radial-gradient(circle, rgba(105,205,194,0.42) 0.7px, transparent 1.05px) 0 0 / 18px 18px, linear-gradient(#06140f,#06140f)",
                  boxShadow: "0 0 0 1px rgba(105,205,194,0.28)",
                }}
              />
              <div
                className="pointer-events-none absolute"
                style={{
                  left: "23.5%",
                  top: "23.5%",
                  width: "53%",
                  height: "53%",
                  transform: "translateZ(-12px)",
                  background: "#0a2218",
                  boxShadow: "0 0 0 1px rgba(105,205,194,0.18)",
                }}
              />

              <svg viewBox="0 0 1000 1000" className="si-io absolute inset-0 h-full w-full overflow-visible" style={{ transform: "translateZ(6px)" }}>
                <defs>
                  <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00BE75" stopOpacity="0.34" />
                    <stop offset="46%" stopColor="#00BE75" stopOpacity="0.07" />
                    <stop offset="100%" stopColor="#00BE75" stopOpacity="0" />
                  </radialGradient>
                  <pattern id={gridId} width="14" height="14" patternUnits="userSpaceOnUse">
                    <path d="M14 0 H0 V14" fill="none" stroke="rgba(105,205,194,0.16)" strokeWidth="0.6" />
                  </pattern>
                  <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse">
                    <path d="M0 7 L7 0" fill="none" stroke="rgba(105,205,194,0.28)" strokeWidth="0.6" />
                  </pattern>
                  <filter id={blurId} x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="10" />
                  </filter>
                  <filter id={shadowId} x="-80%" y="-120%" width="260%" height="340%">
                    <feGaussianBlur stdDeviation="12" />
                  </filter>
                  <radialGradient id={fadeId} cx="500" cy="500" r="640" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="64%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#000000" />
                  </radialGradient>
                  <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
                    <rect width="1000" height="1000" fill={`url(#${fadeId})`} />
                  </mask>
                </defs>

                <ellipse cx="500" cy="776" rx="188" ry="30" fill="rgba(0,0,0,0.55)" filter={`url(#${shadowId})`} />

                <circle cx="500" cy="500" r="250" fill={`url(#${glowId})`} />

                <g mask={`url(#${maskId})`}>
                  {TRACES.map((trace, index) => (
                    <path key={`t-${index}`} d={trace.d} className={trace.dim ? "si-trace-dim" : "si-trace"} />
                  ))}
                </g>

                <path
                  d={`M ${DIE.x - 36} ${DIE.y - 16} H ${DIE.x - 16} V ${DIE.y - 36} M ${RIGHT + 16} ${DIE.y - 36} V ${DIE.y - 16} H ${RIGHT + 36} M ${RIGHT + 36} ${BOTTOM + 16} H ${RIGHT + 16} V ${BOTTOM + 36} M ${DIE.x - 16} ${BOTTOM + 36} V ${BOTTOM + 16} H ${DIE.x - 36}`}
                  fill="none"
                  stroke="rgba(105,205,194,0.45)"
                  strokeWidth="1.2"
                />

                <rect x={DIE.x} y={DIE.y} width={DIE.s} height={DIE.s} fill="#071610" stroke="rgba(105,205,194,0.62)" strokeWidth="1.4" />
                <rect x={DIE.x} y={DIE.y} width={DIE.s} height={DIE.s} fill={`url(#${gridId})`} />
                <rect x="276" y="276" width="448" height="448" fill="none" stroke="rgba(105,205,194,0.22)" strokeWidth="1" />

                {PADS.map((pad, index) => (
                  <rect key={index} x={pad.x} y={pad.y} width={pad.w} height={pad.h} fill="#0d3a2d" stroke="rgba(105,205,194,0.72)" strokeWidth="0.8" />
                ))}

                {BLOCKS.map((block, index) => (
                  <g key={`${block.x}-${block.y}`}>
                    <rect
                      x={block.x}
                      y={block.y}
                      width={block.w}
                      height={block.h}
                      fill={block.hatch ? `url(#${hatchId})` : "rgba(105,205,194,0.045)"}
                      stroke="rgba(105,205,194,0.4)"
                      strokeWidth="1"
                    />
                    <rect
                      className={`si-io-block si-io-block-${index} si-anim`}
                      x={block.x}
                      y={block.y}
                      width={block.w}
                      height={block.h}
                      fill="rgba(105,205,194,0.06)"
                      stroke="rgba(231,255,246,0.9)"
                      strokeWidth="1.8"
                    />
                  </g>
                ))}

                <path
                  d="M360 360 H430 M470 330 V400 M560 470 H640 M520 560 V640 M400 600 H470"
                  fill="none"
                  stroke="rgba(105,205,194,0.38)"
                  strokeWidth="1"
                />

                {IO_INPUTS.map((input) => (
                  <path key={`${input.id}-route`} d={input.d} className="si-trace si-io-route" />
                ))}
                <path d={IO_OUTPUT.d} className="si-trace si-io-route si-io-route-out" />
                <path d={IO_OUTPUT.d} className="si-io-out-hold si-anim" />

                <circle cx="500" cy="500" r="58" fill="#00BE75" filter={`url(#${blurId})`} className="si-io-core si-anim" />
                <rect x="468" y="468" width="64" height="64" fill="rgba(0,190,117,0.2)" stroke="#00BE75" strokeWidth="1.35" />
                <rect className="si-io-core-stroke si-anim" x="468" y="468" width="64" height="64" fill="rgba(0,190,117,0.55)" stroke="#e7fff6" strokeWidth="1.8" />
                <rect x="486" y="486" width="28" height="28" fill="none" stroke="rgba(238,253,249,0.72)" strokeWidth="1" />
                <rect className="si-io-core-stroke si-anim" x="486" y="486" width="28" height="28" fill="none" stroke="#eefdf9" strokeWidth="1.35" />
                <path d="M500 478 V522 M478 500 H522" fill="none" stroke="rgba(238,253,249,0.45)" strokeWidth="0.8" />
                <rect className="si-io-shock si-anim" x="468" y="468" width="64" height="64" />

                {IO_INPUTS.map((input) => (
                  <rect
                    key={`${input.id}-pad`}
                    x={input.pad.x}
                    y={input.pad.y}
                    width={input.pad.w}
                    height={input.pad.h}
                    fill="#0d3a2d"
                    stroke="rgba(105,205,194,0.8)"
                    strokeWidth="1.1"
                  />
                ))}
                <rect
                  x={IO_OUTPUT.pad.x}
                  y={IO_OUTPUT.pad.y}
                  width={IO_OUTPUT.pad.w}
                  height={IO_OUTPUT.pad.h}
                  fill="#0d3a2d"
                  stroke="rgba(105,205,194,0.8)"
                  strokeWidth="1.1"
                />
                {IO_INPUTS.map((input, index) => (
                  <rect
                    key={`${input.id}-flash`}
                    className={`si-io-pad-flash si-io-pad-flash-${index} si-anim`}
                    x={input.pad.x}
                    y={input.pad.y}
                    width={input.pad.w}
                    height={input.pad.h}
                  />
                ))}
                <rect className="si-io-out-pad si-anim" x={IO_OUTPUT.pad.x} y={IO_OUTPUT.pad.y} width={IO_OUTPUT.pad.w} height={IO_OUTPUT.pad.h} />

                {IO_INPUTS.map((input, index) => (
                  <path key={`${input.id}-glow`} d={input.d} pathLength={1} className={`si-io-in-glow si-io-in-glow-${index} si-anim`} />
                ))}
                {IO_INPUTS.map((input, index) => (
                  <path key={`${input.id}-tail`} d={input.d} pathLength={1} className={`si-io-in-tail si-io-in-tail-${index} si-anim`} />
                ))}
                {IO_INPUTS.map((input, index) => (
                  <path key={`${input.id}-head`} d={input.d} pathLength={1} className={`si-io-in-head si-io-in-head-${index} si-anim`} />
                ))}
                <path d={IO_OUTPUT.d} pathLength={1} className="si-io-out-glow si-anim" />
                <path d={IO_OUTPUT.d} pathLength={1} className="si-io-out-tail si-anim" />
                <path d={IO_OUTPUT.d} pathLength={1} className="si-io-out-head si-anim" />

                <circle className="si-io-flare-glow si-anim" cx={OUT_PIN.x} cy={OUT_PIN.y} r={22} />
                <circle className="si-io-flare si-anim" cx={OUT_PIN.x} cy={OUT_PIN.y} r={9} fill="none" />
                <circle className="si-io-flare si-io-flare-2 si-anim" cx={OUT_PIN.x} cy={OUT_PIN.y} r={9} fill="none" />

                {SHOW_IO_LABELS ? (
                  <>
                    <text
                      x={112}
                      y={396}
                      fill="rgba(105,205,194,0.6)"
                      fontSize={20}
                      style={{ fontFamily: "var(--font-ibm-mono), ui-monospace, monospace", letterSpacing: "0.2em" }}
                    >
                      IN
                    </text>
                    <text
                      x={OUT_PIN.x - 78}
                      y={OUT_PIN.y - 16}
                      fill="rgba(105,205,194,0.6)"
                      fontSize={20}
                      style={{ fontFamily: "var(--font-ibm-mono), ui-monospace, monospace", letterSpacing: "0.2em" }}
                    >
                      OUT
                    </text>
                  </>
                ) : null}
              </svg>

              <div
                className="pointer-events-none absolute overflow-hidden"
                style={{ left: "25%", top: "25%", width: "50%", height: "50%", transform: "translateZ(16px)" }}
              >
                <div className="si-sheen si-anim" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
