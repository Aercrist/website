import { D } from "./data";

/* Figure 2: the reloadable lane as built, R2 with the R1 unpacker drawn in place. Widths are those of
   the RTL in the study (rtl/lane/ternary_lane.sv, ternary_lane_packed.sv, ternary_sum.sv). */

const SUM_Y = [36, 100, 164, 228];

export function LaneDiagram() {
  return (
    <svg viewBox="0 0 1100 352" role="img" aria-labelledby="lane-diagram-title" className="note-svg">
      <title id="lane-diagram-title">
        The reloadable ternary lane: input registers, an unpacker in R1 only, four sums of {D.subWeights}{" "}
        terms each, and registers on the sums.
      </title>
      <defs>
        <marker id="bl-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 8 4 0 8z" className="note-svg__fill" />
        </marker>
      </defs>

      {/* inputs */}
      <text x="8" y="98" className="note-svg__small">
        activations, {D.xPortBits} b
      </text>
      <line x1="8" y1="110" x2="196" y2="110" className="note-svg__wire" markerEnd="url(#bl-arrow)" />
      <text x="8" y="178" className="note-svg__small">
        R2: codes, {D.wPortBits} b
      </text>
      <text x="8" y="218" className="note-svg__small">
        R1: bytes, {D.qPortBits} b
      </text>
      <line x1="8" y1="192" x2="196" y2="192" className="note-svg__wire" markerEnd="url(#bl-arrow)" />

      {/* input registers */}
      <rect x="200" y="70" width="130" height="160" rx="6" className="note-svg__box" />
      <text x="214" y="98" className="note-svg__head">
        registers
      </text>
      <text x="214" y="122" className="note-svg__text">
        activations
      </text>
      <text x="214" y="141" className="note-svg__text">
        and weights
      </text>

      {/* unpacker, R1 only */}
      <rect x="360" y="162" width="140" height="62" rx="6" className="note-svg__box" strokeDasharray="5 4" />
      <text x="372" y="186" className="note-svg__text">
        PTQ1_0 unpack
      </text>
      <text x="372" y="208" className="note-svg__small">
        R1 only
      </text>
      <line x1="330" y1="192" x2="356" y2="192" className="note-svg__wire" markerEnd="url(#bl-arrow)" />
      <line x1="500" y1="192" x2="524" y2="192" className="note-svg__wire" />
      <line x1="330" y1="110" x2="536" y2="110" className="note-svg__wire" />

      {/* buses into the four sums */}
      <line x1="524" y1="58" x2="524" y2="252" className="note-svg__wire" />
      <line x1="536" y1="58" x2="536" y2="252" className="note-svg__wire" />
      <text x="360" y="300" className="note-svg__small">
        {D.subWeights} codes and {D.subWeights} activations to each sum
      </text>

      {SUM_Y.map((y) => (
        <g key={y}>
          <line x1="536" y1={y + 22} x2="576" y2={y + 22} className="note-svg__wire" markerEnd="url(#bl-arrow)" />
          <rect x="580" y={y} width="250" height="46" rx="6" className="note-svg__box" />
          <text x="594" y={y + 20} className="note-svg__text">
            ternary sum, {D.subWeights} terms
          </text>
          <text x="594" y={y + 38} className="note-svg__small">
            x, zero or −x into one tree
          </text>
          <line x1="830" y1={y + 22} x2="866" y2={y + 22} className="note-svg__wire" markerEnd="url(#bl-arrow)" />
        </g>
      ))}
      <text x="848" y="26" textAnchor="middle" className="note-svg__small">
        {D.sumBits} b each
      </text>

      {/* sum registers */}
      <rect x="870" y="70" width="110" height="160" rx="6" className="note-svg__box" />
      <text x="882" y="98" className="note-svg__head">
        registers
      </text>
      <text x="882" y="122" className="note-svg__text">
        {D.sums} sums
      </text>
      <line x1="980" y1="150" x2="1094" y2="150" className="note-svg__wire" markerEnd="url(#bl-arrow)" />
      <text x="1094" y="138" textAnchor="end" className="note-svg__small">
        out, {D.sumPortBits} b
      </text>

      <text x="8" y="326" className="note-svg__small">
        F0 to F7 have no weight pins: their weights are constants, and only the activations with a
      </text>
      <text x="8" y="344" className="note-svg__small">
        non-zero weight are inputs, {D.nonzeroGroup} of them, or {D.f2Inputs} in F2.
      </text>
    </svg>
  );
}

/* Figure 3: energy per token by kind, one bar per design point. Categorical colours in a fixed order,
   validated as a palette against the light surface (adjacent pairs separate under colour-vision
   deficiency); every segment is also named in the legend and in Table 3, and carries its value as
   hover text. */

export const KIND = [
  { id: "arith", label: "arithmetic (lanes, multipliers, MACs, Hadamard)", color: "#257de0" },
  { id: "weights", label: "memory: weights and embedding row", color: "#f47230" },
  { id: "kvstate", label: "memory: KV cache and DeltaNet state", color: "#00b894" },
  { id: "wires", label: "on-chip wires", color: "#f2a600" },
  { id: "leak", label: "fixed lanes leaking while idle", color: "#ee7fac" },
] as const;

const NAME: Record<string, string> = {
  D1: "D1, weights in HBM",
  D2: "D2, weights in SRAM",
  D3: "D3, weights as logic",
};

const X0 = 190;
const PX = 3.2; // drawing units per mJ: 212 mJ ends at 868, its label inside the 1000-unit box
const ROW = 64;

export function EnergyBars() {
  return (
    <svg viewBox="0 0 1000 250" role="img" aria-labelledby="energy-bars-title" className="note-svg">
      <title id="energy-bars-title">
        Energy per token of the three design points, split into arithmetic, weight memory, KV cache and state
        memory, on-chip wires, and idle leakage of the fixed lanes.
      </title>
      {D.ticks.map((t) => (
        <g key={t}>
          <line x1={X0 + Number(t) * PX} y1="14" x2={X0 + Number(t) * PX} y2={24 + 3 * ROW} className="note-svg__leader" />
          <text x={X0 + Number(t) * PX} y={44 + 3 * ROW} textAnchor="middle" className="note-svg__small">
            {t}
          </text>
        </g>
      ))}
      <text x={X0} y={70 + 3 * ROW} className="note-svg__small">
        mJ per token, batch 1, at {D.tokS} tok/s and {D.ctx} tokens of context
      </text>
      {D.bars.map((b, i) => {
        const y = 24 + i * ROW;
        let x = X0;
        return (
          <g key={b.pt}>
            <text x="8" y={y + 27} className="note-svg__text">
              {NAME[b.pt]}
            </text>
            {b.vals.map((v, k) => {
              if (v <= 0) return null;
              const w = Math.max(v * PX - 2, 1.5);
              const label = `${NAME[b.pt]}, ${KIND[k].label}: ${b.shown[k]} mJ`;
              // Segments wide enough carry their value in print and on screen; every segment shows its
              // value on hover, keyboard focus or tap.
              const inside = w >= 64;
              const seg = (
                <g key={KIND[k].id} className="note-bar" tabIndex={0} role="img" aria-label={label}>
                  <title>{label}</title>
                  <rect x={x} y={y + 8} width={w} height="28" rx="2" fill={KIND[k].color} />
                  {inside ? (
                    <text x={x + w / 2} y={y + 27} textAnchor="middle" className="note-bar__val">
                      {b.shown[k]}
                    </text>
                  ) : (
                    <text x={x + w / 2} y={y + 3} textAnchor="middle" className="note-bar__tip">
                      {b.shown[k]} mJ
                    </text>
                  )}
                </g>
              );
              x += v * PX;
              return seg;
            })}
            <text x={x + 8} y={y + 27} className="note-svg__text">
              {b.total} mJ
            </text>
          </g>
        );
      })}
    </svg>
  );
}
