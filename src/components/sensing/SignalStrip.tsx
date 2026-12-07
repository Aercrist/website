/* One continuous signal under the three steps of "Sense, understand, act": the raw input, noisy (sense); the same
   input with the one event the chip picks out of it (understand); then a quiet line and the alert going out to an
   operator, a SCADA system and a valve (act). Inline SVG drawn on the server from a seeded sequence, so it is the same
   on every load, costs no script and needs no motion. Decoration: the steps above it say the same in words. */

const W = 1200;
const H = 150;
const MID = 70;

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

function wave(x0: number, x1: number, noise: number, event?: { at: number; height: number }) {
  const rnd = seeded(Math.round(x0) + 11);
  const points: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    let y = MID + Math.sin(x * 0.09) * 6 + Math.sin(x * 0.031) * 8 + (rnd() - 0.5) * noise;
    if (event) y -= event.height * Math.exp(-(((x - event.at) / 9) ** 2));
    points.push(`${x},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

const ENDS = [
  { label: "operator", y: 34 },
  { label: "SCADA", y: MID },
  { label: "valve", y: 106 },
];

export function SignalStrip() {
  const event = 600;
  return (
    <figure className="signal-strip" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} role="presentation">
        {["1 · sense", "2 · understand", "3 · act"].map((label, i) => (
          <text key={label} className="signal-strip__step" x={i * 400} y={12}>
            {label}
          </text>
        ))}
        {/* Sense: everything the node hears, all the time. */}
        <polyline className="signal-strip__raw" points={wave(0, 400, 26)} />
        {/* Understand: the same input, faint, with the one event the chip picks out of it. */}
        <polyline className="signal-strip__faint" points={wave(400, 800, 26)} />
        <polyline className="signal-strip__event" points={wave(event - 40, event + 40, 0, { at: event, height: 46 })} />
        <path className="signal-strip__bracket" d={`M${event - 34} 128 v8 h68 v-8`} />
        <text className="signal-strip__label" x={event} y={148} textAnchor="middle">
          event
        </text>
        {/* Act: nothing to send until it matters; then one alert, to wherever it is needed. */}
        <line className="signal-strip__quiet" x1={800} y1={MID} x2={930} y2={MID} />
        <circle className="signal-strip__node" cx={938} cy={MID} r={7} />
        {ENDS.map((end) => (
          <g key={end.label}>
            <path className="signal-strip__alert" d={`M946 ${MID} C 1000 ${MID}, 1000 ${end.y}, 1060 ${end.y}`} />
            <circle className="signal-strip__end" cx={1066} cy={end.y} r={4} />
            <text className="signal-strip__label" x={1078} y={end.y + 4}>
              {end.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
