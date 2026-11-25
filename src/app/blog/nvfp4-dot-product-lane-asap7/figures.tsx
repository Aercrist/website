import { D } from "./data";
import { P } from "./placement";

/* Stage colours: one hue, light to dark in pipeline order. Checked as an ordinal ramp against the
   figure surface (lightness monotone, steps visible, light end above 2:1). Every stage is also
   labelled on the figure, so the colour never carries the identity alone. */
export const STAGE_COLOR = ["#4fc39c", "#1aa178", "#007c5a", "#005941", "#08362a"] as const;

export const STAGES = [
  { id: "S0", work: "input registers", flops: D.s0Flops },
  { id: "S1", work: "16 products, adder tree, scale decode", flops: D.s1Flops },
  { id: "S2", work: "block sum times scale mantissas", flops: D.s2Flops },
  { id: "S3", work: "normalise the block term", flops: D.s3Flops },
  { id: "S4", work: "binary32 accumulator", flops: D.s4Flops },
] as const;

/* ---- Figure: the five stages -------------------------------------------------------------- */

const BOX = [
  { x: 50, lines: ["weight codes", "activation codes", "two scale bytes"] },
  { x: 252, lines: ["16 products", "adder tree to D", "Mw x Mx, Ew + Ex"] },
  { x: 454, lines: ["|D| x (Mw Mx)", "gives P"] },
  { x: 656, lines: ["leading-zero count", "left shift"] },
  { x: 858, lines: ["swap, align, add", "normalise, round", "to nearest even"] },
];
const WIRE = [
  `${D.inBits} b`,
  `D ${D.dBits} b, M ${D.mmBits} b, E ${D.expSumBits} b`,
  `P ${D.pBits} b, E ${D.expSumBits} b`,
  `T ${D.pBits} b, exp ${D.termExpBits} b`,
];
const BOX_W = 172;
const BOX_Y = 96;
const BOX_H = 136;
const MID = BOX_Y + 62;

export function LaneDiagram() {
  return (
    <svg viewBox="0 0 1100 250" role="img" aria-labelledby="lane-diagram-title" className="note-svg">
      <title id="lane-diagram-title">
        The five register stages of the block. Stage S4, the accumulator, feeds its own output back
        into its adder and sets the clock.
      </title>
      <defs>
        <marker id="lane-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 8 4 0 8z" className="note-svg__fill" />
        </marker>
      </defs>

      {/* inputs */}
      <line x1="6" y1={MID} x2={BOX[0].x - 4} y2={MID} className="note-svg__wire" markerEnd="url(#lane-arrow)" />
      <text x="6" y={MID - 10} className="note-svg__small">
        in
      </text>

      {BOX.map((b, i) => (
        <g key={STAGES[i].id}>
          <rect
            x={b.x}
            y={BOX_Y}
            width={BOX_W}
            height={BOX_H}
            rx="6"
            className={i === 4 ? "note-svg__box note-svg__box--loop" : "note-svg__box"}
          />
          <rect x={b.x} y={BOX_Y} width="8" height={BOX_H} rx="3" fill={STAGE_COLOR[i]} />
          <text x={b.x + 20} y={BOX_Y + 28} className="note-svg__head">
            {STAGES[i].id}
          </text>
          {b.lines.map((line, k) => (
            <text key={line} x={b.x + 20} y={BOX_Y + 54 + 19 * k} className="note-svg__text">
              {line}
            </text>
          ))}
          <text x={b.x + 20} y={BOX_Y + BOX_H - 12} className="note-svg__small">
            {STAGES[i].flops} flip-flops
          </text>
          {i < 4 ? (
            <>
              <line
                x1={b.x + BOX_W}
                y1={MID}
                x2={BOX[i + 1].x - 4}
                y2={MID}
                className="note-svg__wire"
                markerEnd="url(#lane-arrow)"
              />
              <line x1={b.x + BOX_W + 15} y1={BOX_Y - 14} x2={b.x + BOX_W + 15} y2={MID - 6} className="note-svg__leader" />
              <text x={b.x + BOX_W + 15} y={BOX_Y - 22} textAnchor="middle" className="note-svg__small">
                {WIRE[i]}
              </text>
            </>
          ) : null}
        </g>
      ))}

      {/* the loop: the rounded sum goes back into the adder on the next clock */}
      <path
        d={`M${BOX[4].x + BOX_W} ${BOX_Y + 30} h30 v-${30 + 58} h-98 v52`}
        className="note-svg__wire note-svg__wire--loop"
        markerEnd="url(#lane-arrow)"
      />
      <text x={BOX[4].x + BOX_W + 32} y="24" textAnchor="end" className="note-svg__small">
        running sum, back within one clock
      </text>

      {/* output */}
      <line x1={BOX[4].x + BOX_W} y1={MID + 30} x2="1094" y2={MID + 30} className="note-svg__wire" markerEnd="url(#lane-arrow)" />
      <text x="1096" y={MID + 52} textAnchor="end" className="note-svg__small">
        out, {D.outBits} b
      </text>
    </svg>
  );
}

/* ---- Figure: where the flip-flops are ----------------------------------------------------- */

const UM = 20; // drawing units per micrometre
const FRAME = 36.76; // the layout picture shows this many micrometres on a side (1,838 px at 0.02 um)
const OFF = ((FRAME - P.die[2]) / 2) * UM;
const SIDE = FRAME * UM;
const px = (x: number) => OFF + x * UM;
const py = (y: number) => OFF + (P.die[3] - y) * UM;

const LABEL: { stage: number; x: number; y: number; anchor: "start" | "end" | "middle" }[] = [
  { stage: 0, x: 4.6, y: 25.8, anchor: "start" },
  { stage: 1, x: 8.6, y: 16.2, anchor: "middle" },
  { stage: 2, x: 17.6, y: 9.4, anchor: "middle" },
  { stage: 3, x: 23.4, y: 9.4, anchor: "middle" },
  { stage: 4, x: 27.6, y: 23.2, anchor: "middle" },
];

export function PlacementMap() {
  const mark = P.flops.filter((f) => f[3] !== "");
  return (
    <svg viewBox={`0 0 ${SIDE} ${SIDE}`} role="img" aria-labelledby="placement-title" className="note-svg">
      <title id="placement-title">
        Positions of the {D.flops} flip-flops of the routed block, coloured by pipeline stage. Input
        registers sit along the left edge, stages S1 to S3 run along the bottom, and the accumulator
        sits at the right edge.
      </title>
      <rect x={px(P.die[0])} y={py(P.die[3])} width={P.die[2] * UM} height={P.die[3] * UM} className="note-svg__die" />
      <rect
        x={px(P.core[0])}
        y={py(P.core[3])}
        width={(P.core[2] - P.core[0]) * UM}
        height={(P.core[3] - P.core[1]) * UM}
        className="note-svg__core"
      />
      {P.pins.map((p, i) => (
        <rect
          key={i}
          x={px(p[0]) - 3}
          y={py(p[1]) - 3}
          width="6"
          height="6"
          className={p[2] === "o" ? "note-svg__pin note-svg__pin--out" : "note-svg__pin"}
        />
      ))}
      {P.flops.map((f) => (
        <circle
          key={f[4]}
          cx={px(f[0] + 0.5)}
          cy={py(f[1] + 0.135)}
          r="6.5"
          fill={STAGE_COLOR[f[2]]}
          className="note-svg__flop"
        >
          <title>{`${f[4]}, stage S${f[2]}`}</title>
        </circle>
      ))}
      {mark.map((f) => (
        <g key={f[3]}>
          <circle cx={px(f[0] + 0.5)} cy={py(f[1] + 0.135)} r="14" className="note-svg__ring" />
          <text
            x={px(f[0] + 0.5) + (f[3] === "a" ? -20 : 20)}
            y={py(f[1] + 0.135) + 8}
            textAnchor={f[3] === "a" ? "end" : "start"}
            className="note-svg__map-label"
          >
            {f[3].toUpperCase()}
          </text>
        </g>
      ))}
      {LABEL.map((l) => (
        <text key={l.stage} x={px(l.x)} y={py(l.y)} textAnchor={l.anchor} className="note-svg__map-label">
          {STAGES[l.stage].id}
        </text>
      ))}
      <text x={px(0)} y={py(P.die[3]) - 11} className="note-svg__map-small">
        inputs
      </text>
      <text x={px(P.die[2])} y={py(P.die[3]) - 11} textAnchor="end" className="note-svg__map-small">
        outputs
      </text>
      {/* scale bar, 5 micrometres */}
      <line x1={px(0)} y1={SIDE - 12} x2={px(5)} y2={SIDE - 12} className="note-svg__scale" />
      <text x={px(5.4)} y={SIDE - 5} className="note-svg__map-small">
        5 µm
      </text>
    </svg>
  );
}
