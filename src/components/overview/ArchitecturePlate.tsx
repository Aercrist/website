/* The home hero's plate: one architecture for three workloads. On the left, everything that arrives (a raw
   physical signal, a token stream, a market feed); in the middle, one die with a workload-matched datapath, its
   weights and state in SRAM tiles beside each processing element, and a sentinel that wakes the array; on the
   right, the one thing that leaves (an event record, the next token, an order).

   Inline SVG drawn on the server from seeded sequences, so it is the same on every load and costs no script. The
   ground is an ordered (Bayer) dither of a brightness field, the same idea as the sensing scenes' ground: density
   reads as brightness. Streams flow in CSS (silicon-fx.css's pause rules stop them off-screen and under reduced
   motion). Decoration: the legend under it says the same in words. */

const W = 1200;
const H = 460;
const LANES = [100, 230, 360];
const DIE = { x: 440, y: 56, w: 320, h: 348 };
const PORTS = [176, 230, 284];

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** The dithered ground: one path of small squares, lit where the field beats the Bayer threshold. */
function ditherPath() {
  const cell = 10;
  const cx = DIE.x + DIE.w / 2;
  const cy = DIE.y + DIE.h / 2;
  let d = "";
  for (let j = 0; j < H / cell; j++) {
    for (let i = 0; i < W / cell; i++) {
      const x = i * cell + cell / 2;
      const y = j * cell + cell / 2;
      // A glow round the die, a fainter haze along the incoming lanes, and almost nothing on the way out.
      const glow = Math.exp(-(((x - cx) / 330) ** 2) - (((y - cy) / 210) ** 2));
      const lanes = x < DIE.x ? Math.max(...LANES.map((ly) => Math.exp(-(((y - ly) / 34) ** 2)))) * 0.45 * (x / DIE.x) : 0;
      const field = 0.85 * glow + lanes;
      if (field > (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 16) d += `M${i * cell + 3} ${j * cell + 3}h3v3h-3z`;
    }
  }
  return d;
}

function noisyWave(x0: number, x1: number, y: number) {
  const rnd = seeded(7);
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    const v = Math.sin(x * 0.11) * 7 + Math.sin(x * 0.037) * 6 + (rnd() - 0.5) * 18;
    p.push(`${x},${(y + v).toFixed(1)}`);
  }
  return p.join(" ");
}

function tokens(x0: number, y: number) {
  const rnd = seeded(23);
  return Array.from({ length: 13 }, (_, i) => ({ x: x0 + i * 21, y: y - 7, o: 0.25 + rnd() * 0.65 }));
}

function ticks(x0: number, x1: number, y: number) {
  const rnd = seeded(41);
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 7) {
    const h = 4 + rnd() * 20;
    const up = rnd() > 0.5 ? -1 : 1;
    p.push(`M${x} ${y}v${(up * h).toFixed(1)}`);
  }
  return p.join("");
}

/** Processing elements, each with its SRAM tile beside it. */
function tiles() {
  const out: { x: number; y: number }[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out.push({ x: DIE.x + 30 + c * 70, y: DIE.y + 52 + r * 58 });
  return out;
}

const INPUTS = ["01 · Raw physical stream", "02 · Token stream", "03 · Market feed"];
const OUTPUTS = ["Event record · <1 bit/s idle", "Next token · 19 mJ", "Order · fixed cycle count"];

export function ArchitecturePlate() {
  const dither = ditherPath();
  return (
    <figure className="ov-plate">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="ov-plate__svg">
        <defs>
          <pattern id="ov-sram" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" className="ov-plate__hatch" />
          </pattern>
        </defs>
        <path d={dither} className="ov-plate__dither" />

        <text x={24} y={30} className="ov-plate__head">
          In · everything
        </text>
        <text x={DIE.x} y={30} className="ov-plate__head">
          On die · what matters
        </text>
        <text x={900} y={30} className="ov-plate__head">
          Out · one decision
        </text>

        {/* Inputs: always arriving. */}
        {LANES.map((y, i) => (
          <text key={INPUTS[i]} x={24} y={y - 34} className="ov-plate__label">
            {INPUTS[i]}
          </text>
        ))}
        <polyline points={noisyWave(24, 300, LANES[0])} className="ov-plate__raw" />
        {tokens(24, LANES[1]).map((t) => (
          <rect key={t.x} x={t.x} y={t.y} width={14} height={14} className="ov-plate__token" style={{ opacity: t.o }} />
        ))}
        <path d={ticks(24, 300, LANES[2])} className="ov-plate__tick" />
        {LANES.map((y, i) => {
          const d = `M300 ${y} C 370 ${y}, 380 ${PORTS[i]}, ${DIE.x} ${PORTS[i]}`;
          return (
            <g key={`in-${y}`}>
              <path d={d} className="ov-plate__wire" />
              <path d={d} className={`ov-plate__flow ov-plate__flow--${i}`} pathLength={1} />
            </g>
          );
        })}

        {/* The die. */}
        <rect x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} className="ov-plate__die" />
        {[
          [DIE.x, DIE.y, 1, 1],
          [DIE.x + DIE.w, DIE.y, -1, 1],
          [DIE.x, DIE.y + DIE.h, 1, -1],
          [DIE.x + DIE.w, DIE.y + DIE.h, -1, -1],
        ].map(([x, y, sx, sy]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y + sy * 18}V${y}H${x + sx * 18}`} className="ov-plate__tick-corner" />
        ))}
        <text x={DIE.x + 30} y={DIE.y + 32} className="ov-plate__label ov-plate__label--die">
          Matched datapath + local SRAM
        </text>
        {tiles().map((t, i) => (
          <g key={`${t.x}-${t.y}`}>
            <rect x={t.x} y={t.y} width={26} height={26} className={`ov-plate__pe${i % 5 === 2 ? " ov-plate__pe--live" : ""}`} />
            <rect x={t.x + 30} y={t.y} width={22} height={26} fill="url(#ov-sram)" className="ov-plate__sram" />
          </g>
        ))}
        <rect x={DIE.x + 30} y={DIE.y + DIE.h - 62} width={136} height={34} className="ov-plate__sentinel" />
        <circle cx={DIE.x + 46} cy={DIE.y + DIE.h - 45} r={4} className="ov-plate__wake" />
        <text x={DIE.x + 58} y={DIE.y + DIE.h - 41} className="ov-plate__label ov-plate__label--small">
          Sentinel · wake
        </text>
        <path d={`M${DIE.x + 176} ${DIE.y + DIE.h - 45}H${DIE.x + 290}`} className="ov-plate__wake-line" />
        <text x={DIE.x + 180} y={DIE.y + DIE.h - 52} className="ov-plate__label ov-plate__label--small">
          tiered wake-up
        </text>

        {/* Outputs: quiet until there is something to say. */}
        {LANES.map((y, i) => {
          const d = `M${DIE.x + DIE.w} ${PORTS[i]} C 830 ${PORTS[i]}, 840 ${y}, 900 ${y} H 1176`;
          return (
            <g key={`out-${y}`}>
              <path d={d} className="ov-plate__wire ov-plate__wire--quiet" />
              <path d={d} className={`ov-plate__shot ov-plate__shot--${i}`} pathLength={1} />
              <text x={900} y={y - 34} className="ov-plate__label">
                {OUTPUTS[i]}
              </text>
            </g>
          );
        })}
        <path d={`M1040 ${LANES[0]} l6 -26 l6 40 l6 -14`} className="ov-plate__event" />
        <rect x={1040} y={LANES[1] - 8} width={16} height={16} className="ov-plate__token ov-plate__token--out" />
        <path d={`M1040 ${LANES[2] - 12} l14 12 l-14 12`} className="ov-plate__event" />
      </svg>
      <figcaption className="ov-plate__legend">
        <p>
          <b>In.</b> A sensor stream, a token stream or a market feed: arriving all the time, mostly unchanged.
        </p>
        <p>
          <b>On die.</b> A datapath shaped to the workload, its weights and state in SRAM beside the logic, and a
          sentinel that wakes the rest only on change.
        </p>
        <p>
          <b>Out.</b> One decision: a located event, the next token, an order. Sub-watt, sub-microsecond, the same
          number of cycles every time.
        </p>
      </figcaption>
    </figure>
  );
}
