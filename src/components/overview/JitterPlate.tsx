/* The deterministic compute hero's plate: the latency distribution of one tick-to-decision path, run two ways.
   A software stack (kernel, scheduler, bus, cache misses, a runtime) spreads into a long tail; a fixed RTL pipeline
   lands every decision in the same bin. Inline SVG from a seeded sequence, drawn on the server. Decoration: the
   page says the same in words. */

const W = 1200;
const H = 300;
const BASE = 248;
const BINS = 96;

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

/** A skewed, long-tailed histogram: a log-normal body and a few far outliers. */
function softwareBins() {
  const rnd = seeded(5);
  const bins = new Array(BINS).fill(0);
  for (let i = 0; i < 6000; i++) {
    const u = Math.max(1e-6, rnd());
    const v = rnd();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    let x = Math.exp(3.05 + 0.42 * z);
    if (rnd() < 0.02) x += 30 + rnd() * 60;
    const b = Math.min(BINS - 1, Math.floor(x));
    bins[b] += 1;
  }
  return bins;
}

export function JitterPlate() {
  const bins = softwareBins();
  const peak = Math.max(...bins);
  const x0 = 40;
  const bw = (W - 80) / BINS;
  const fixedBin = 6;
  return (
    <figure className="dc-plate">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="dc-plate__svg">
        <line x1={x0} y1={BASE} x2={W - 40} y2={BASE} className="dc-plate__axis" />
        <text x={x0} y={BASE + 28} className="dc-plate__label">
          Tick in
        </text>
        <text x={W - 40} y={BASE + 28} textAnchor="end" className="dc-plate__label">
          Latency to decision →
        </text>
        {bins.map((n, i) =>
          n ? (
            <rect
              key={i}
              x={x0 + i * bw + 1}
              y={BASE - (n / peak) * 150}
              width={bw - 2}
              height={(n / peak) * 150}
              className="dc-plate__soft"
            />
          ) : null,
        )}
        <rect x={x0 + fixedBin * bw + 1} y={BASE - 210} width={bw - 2} height={210} className="dc-plate__fixed" />
        <path d={`M${x0 + fixedBin * bw + bw / 2} ${BASE - 218}V${BASE - 236}H${x0 + fixedBin * bw + 46}`} className="dc-plate__lead" />
        <text x={x0 + fixedBin * bw + 54} y={BASE - 232} className="dc-plate__label dc-plate__label--fixed">
          Custom RTL · every decision in one bin
        </text>
        <path d={`M${x0 + 34 * bw} ${BASE - 112}V${BASE - 180}H${x0 + 40 * bw}`} className="dc-plate__lead dc-plate__lead--soft" />
        <text x={x0 + 40 * bw + 8} y={BASE - 176} className="dc-plate__label">
          Software stack · kernel, bus, cache, runtime
        </text>
        <path d={`M${x0 + 82 * bw} ${BASE - 10}V${BASE - 70}`} className="dc-plate__lead dc-plate__lead--soft" />
        <text x={x0 + 82 * bw} y={BASE - 78} textAnchor="middle" className="dc-plate__label">
          the tail you trade on
        </text>
      </svg>
    </figure>
  );
}
