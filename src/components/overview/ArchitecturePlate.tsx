/* The home hero's plate: one stream, one matched datapath. A system is built around a single workload, so the
   plate shows one at a time: pick sensing, a model or a market feed, and the same three stages redraw for it.
   01, the input stream arriving all the time; 02, a datapath shaped to that stream, its weights and state in SRAM
   tiles beside each processing element, and the state or wake-up logic that keeps it quiet between events; 03, the
   one deterministic output that leaves.

   Inline SVG drawn on the server from seeded sequences, so it is the same on every load. The workload picker is a
   native radio group: CSS (:has) shows the matching layer, so it needs no script and is keyboard-operable with the
   arrow keys. The ground is an ordered (Bayer) dither of a brightness field, the same idea as the sensing scenes'
   ground: density reads as brightness. Streams flow in CSS (silicon-fx.css's pause rules stop them off-screen and
   under reduced motion). The legend under it says the same in words, per workload. */

const W = 1200;
const H = 400;
const LANE = 206;
const DIE = { x: 430, y: 48, w: 340, h: 316 };
const OUT_X = 880;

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
      // A glow round the die, a haze along the one incoming lane, and almost nothing on the way out.
      const glow = Math.exp(-(((x - cx) / 330) ** 2) - ((y - cy) / 200) ** 2);
      const lane =
        x < DIE.x ? Math.exp(-(((y - LANE) / 40) ** 2)) * 0.5 * (x / DIE.x) : 0;
      const field = 0.85 * glow + lane;
      if (field > (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 16)
        d += `M${i * cell + 3} ${j * cell + 3}h3v3h-3z`;
    }
  }
  return d;
}

function noisyWave(x0: number, x1: number, y: number) {
  const rnd = seeded(7);
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    const v =
      Math.sin(x * 0.11) * 8 + Math.sin(x * 0.037) * 7 + (rnd() - 0.5) * 22;
    p.push(`${x},${(y + v).toFixed(1)}`);
  }
  return p.join(" ");
}

function tokens(x0: number, y: number) {
  const rnd = seeded(23);
  return Array.from({ length: 12 }, (_, i) => ({
    x: x0 + i * 23,
    y: y - 8,
    o: 0.25 + rnd() * 0.65,
  }));
}

function ticks(x0: number, x1: number, y: number) {
  const rnd = seeded(41);
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 7) {
    const h = 4 + rnd() * 24;
    const up = rnd() > 0.5 ? -1 : 1;
    p.push(`M${x} ${y}v${(up * h).toFixed(1)}`);
  }
  return p.join("");
}

/** Processing elements, each with its SRAM tile beside it. */
const TILES = Array.from({ length: 16 }, (_, i) => ({
  x: DIE.x + 30 + (i % 4) * 74,
  y: DIE.y + 56 + Math.floor(i / 4) * 50,
}));

type Workload = {
  id: "sensing" | "model" | "market";
  pick: string;
  input: string;
  datapath: string;
  state: string;
  wake: string;
  output: string;
  /** Which processing elements are lit: sparse for sensing, every layer for a model, one pipeline row for a feed. */
  live: number[];
  legend: { input: string; die: string; output: string };
};

const WORKLOADS: Workload[] = [
  {
    id: "sensing",
    pick: "Sensing & autonomy",
    input: "Vibration · acoustic · RF, always on",
    datapath: "Event classifier · weights in SRAM",
    state: "Sentinel · wake on change",
    wake: "tiered wake-up",
    output: "Event record · <1 bit/s idle",
    live: [5],
    legend: {
      input:
        "One raw physical stream from one installed sensor, arriving all the time and mostly unchanged.",
      die: "A classifier shaped to that signal, its weights and state in SRAM beside the logic, and a sentinel that wakes the array only on change.",
      output:
        "A located, classified event record, and near-silence the rest of the time, at 10 to 150 mW.",
    },
  },
  {
    id: "model",
    pick: "Model on chip",
    input: "Token stream · one model",
    datapath: "Model layers · weights in SRAM",
    state: "Sequence state on die",
    wake: "weights resident",
    output: "Next token · 19 mJ",
    live: [0, 5, 10, 15],
    legend: {
      input:
        "One model's token stream: one architecture, one precision, the same every request.",
      die: "A datapath fitted to that model's layers and precision, with its weights and sequence state held in SRAM beside the logic.",
      output:
        "The next token at a known energy: 19 mJ per token in our open Ternary Bonsai study, against 212 mJ from HBM.",
    },
  },
  {
    id: "market",
    pick: "Deterministic compute",
    input: "Market data feed · one venue",
    datapath: "Parse → features → score",
    state: "Book state in SRAM",
    wake: "fixed schedule",
    output: "Order · fixed cycle count",
    live: [4, 5, 6, 7],
    legend: {
      input: "One venue's market data, packet by packet, at line rate.",
      die: "Parsing, features, scoring and inline validation in one clocked pipeline, with the order book held on chip.",
      output:
        "A decision on every tick in the same number of cycles, measured in nanoseconds to microseconds.",
    },
  },
];

const IN_X0 = 24;
const IN_X1 = 300;

function InputStream({ id }: { id: Workload["id"] }) {
  if (id === "sensing")
    return (
      <polyline
        points={noisyWave(IN_X0, IN_X1, LANE)}
        className="ov-plate__raw"
      />
    );
  if (id === "model")
    return (
      <>
        {tokens(IN_X0, LANE).map((t) => (
          <rect
            key={t.x}
            x={t.x}
            y={t.y}
            width={15}
            height={15}
            className="ov-plate__token"
            style={{ opacity: t.o }}
          />
        ))}
      </>
    );
  return <path d={ticks(IN_X0, IN_X1, LANE)} className="ov-plate__tick" />;
}

function OutputGlyph({ id }: { id: Workload["id"] }) {
  const x = 1060;
  if (id === "sensing")
    return (
      <path
        d={`M${x} ${LANE} l7 -30 l7 46 l7 -16`}
        className="ov-plate__event"
      />
    );
  if (id === "model")
    return (
      <rect
        x={x}
        y={LANE - 9}
        width={18}
        height={18}
        className="ov-plate__token ov-plate__token--out"
      />
    );
  return (
    <path d={`M${x} ${LANE - 14} l16 14 l-16 14`} className="ov-plate__event" />
  );
}

export function ArchitecturePlate() {
  const dither = ditherPath();
  const inWire = `M${IN_X1} ${LANE} H${DIE.x}`;
  const outWire = `M${DIE.x + DIE.w} ${LANE} H1176`;
  const stateY = DIE.y + DIE.h - 56;
  return (
    <figure className="ov-plate">
      <div className="ov-plate__bar">
        <div>
          <p className="ov-plate__title">One stream. One matched datapath.</p>
          <p className="ov-plate__note">
            Each system is shaped around one workload, not a combined feed.
          </p>
        </div>
        <fieldset className="choices ov-plate__picker">
          <legend className="sr-only">
            Show the datapath for one workload
          </legend>
          <div className="choices__row">
            {WORKLOADS.map((w, i) => (
              <label key={w.id} className="choice ov-plate__pick">
                <input
                  type="radio"
                  name="ov-workload"
                  value={w.id}
                  defaultChecked={i === 0}
                />
                <span aria-hidden className="ov-plate__pick-n">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {w.pick}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        focusable="false"
        className="ov-plate__svg"
      >
        <defs>
          <pattern
            id="ov-sram"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="5" className="ov-plate__hatch" />
          </pattern>
        </defs>
        <path d={dither} className="ov-plate__dither" />

        <text x={IN_X0} y={24} className="ov-plate__head">
          01 · Input stream
        </text>
        <text x={DIE.x} y={24} className="ov-plate__head">
          02 · Matched datapath
        </text>
        <text x={OUT_X} y={24} className="ov-plate__head">
          03 · Deterministic output
        </text>

        {/* The one stream in, and the one result out. */}
        <path d={inWire} className="ov-plate__wire" />
        <path d={inWire} className="ov-plate__flow" pathLength={1} />
        <path d={outWire} className="ov-plate__wire ov-plate__wire--quiet" />
        <path d={outWire} className="ov-plate__shot" pathLength={1} />

        {/* The die: the same discipline every time, shaped to whichever stream it serves. */}
        <rect
          x={DIE.x}
          y={DIE.y}
          width={DIE.w}
          height={DIE.h}
          className="ov-plate__die"
        />
        {[
          [DIE.x, DIE.y, 1, 1],
          [DIE.x + DIE.w, DIE.y, -1, 1],
          [DIE.x, DIE.y + DIE.h, 1, -1],
          [DIE.x + DIE.w, DIE.y + DIE.h, -1, -1],
        ].map(([x, y, sx, sy]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y + sy * 18}V${y}H${x + sx * 18}`}
            className="ov-plate__tick-corner"
          />
        ))}
        {TILES.map((t) => (
          <g key={`${t.x}-${t.y}`}>
            <rect
              x={t.x}
              y={t.y}
              width={26}
              height={26}
              className="ov-plate__pe"
            />
            <rect
              x={t.x + 30}
              y={t.y}
              width={22}
              height={26}
              fill="url(#ov-sram)"
              className="ov-plate__sram"
            />
          </g>
        ))}
        <rect
          x={DIE.x + 30}
          y={stateY}
          width={210}
          height={34}
          className="ov-plate__sentinel"
        />
        <circle
          cx={DIE.x + 46}
          cy={stateY + 17}
          r={4}
          className="ov-plate__wake"
        />
        <path
          d={`M${DIE.x + 240} ${stateY + 17}H${DIE.x + DIE.w - 20}`}
          className="ov-plate__wake-line"
        />

        {WORKLOADS.map((w) => (
          <g key={w.id} className="ov-plate__w" data-w={w.id}>
            <text x={IN_X0} y={LANE - 52} className="ov-plate__label">
              {w.input}
            </text>
            <InputStream id={w.id} />
            <text
              x={DIE.x + 30}
              y={DIE.y + 36}
              className="ov-plate__label ov-plate__label--die"
            >
              {w.datapath}
            </text>
            {w.live.map((i) => (
              <rect
                key={i}
                x={TILES[i].x}
                y={TILES[i].y}
                width={26}
                height={26}
                className="ov-plate__pe ov-plate__pe--live"
              />
            ))}
            {w.id === "market" && (
              <path
                d={`M${TILES[4].x + 26} ${TILES[4].y + 13}H${TILES[7].x}`}
                className="ov-plate__pipe"
              />
            )}
            <text
              x={DIE.x + 58}
              y={stateY + 21}
              className="ov-plate__label ov-plate__label--small"
            >
              {w.state}
            </text>
            <text
              x={DIE.x + DIE.w - 20}
              y={stateY - 8}
              textAnchor="end"
              className="ov-plate__label ov-plate__label--small"
            >
              {w.wake}
            </text>
            <text x={OUT_X} y={LANE - 52} className="ov-plate__label">
              {w.output}
            </text>
            <OutputGlyph id={w.id} />
          </g>
        ))}
      </svg>

      <figcaption>
        {WORKLOADS.map((w) => (
          <div key={w.id} className="ov-plate__legend" data-w={w.id}>
            <p>
              <b>01 · In.</b> {w.legend.input}
            </p>
            <p>
              <b>02 · On die.</b> {w.legend.die}
            </p>
            <p>
              <b>03 · Out.</b> {w.legend.output}
            </p>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}
