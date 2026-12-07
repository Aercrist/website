import Link from "next/link";
import { D } from "@/app/model-on-chip/studies/ternary-bonsai-27b-silicon/data";

/* The landing page's proof: one model, two places for its weights. Energy per token for Ternary Bonsai 2.5 27B
   with the weights in HBM off the die (design point D1, the way a GPU holds them) and in SRAM beside the logic
   (D2, the way we design), split into the arithmetic, which is the same in both, and moving the weights, KV cache
   and state. Every number is read from the study's own data file, so change it there and it changes here. */

const BONSAI = "/model-on-chip/studies/ternary-bonsai-27b-silicon";

type Bar = (typeof D.bars)[number];

/** Arithmetic is the first kind; everything else in the study's split (weights, KV and state, wires) is data movement. */
function split(bar: Bar) {
  const arith: number = bar.vals[0];
  const moving = bar.vals.slice(1).reduce<number>((sum, v) => sum + v, 0);
  return { arith, moving, total: Number(bar.total) };
}

const d1 = D.bars.find((b) => b.pt === "D1")!;
const d2 = D.bars.find((b) => b.pt === "D2")!;
const MAX = Number(d1.total);
const RATIO = Math.round(Number(d1.total) / Number(d2.total));
const RATE = Number(D.tokS.replace(/,/g, ""));

const ROWS = [
  { bar: d1, label: "Weights in HBM, off the die", who: "how a GPU holds them" },
  { bar: d2, label: "Weights in SRAM, beside the logic", who: "the chip we design", ours: true },
];

const pct = (v: number) => `${((v / MAX) * 100).toFixed(2)}%`;

export function TokenEnergy() {
  const arithmetic = split(d2).arith.toFixed(1);
  return (
    <figure className="tok band-night">
      <div className="tok__head">
        <p className="eyebrow">Open hardware study · Ternary Bonsai 2.5 27B</p>
        <p className="tok__title">
          Same model. Same arithmetic. <span className="tok__accent">{RATIO}x less energy per token.</span>
        </p>
        <p className="tok__sub">
          The arithmetic costs {arithmetic} mJ a token either way. What changes is how far the weights travel.
        </p>
      </div>

      <ul className="tok__rows">
        {ROWS.map(({ bar, label, who, ours }) => {
          const s = split(bar);
          const watts = Math.round((s.total * RATE) / 1000);
          return (
            <li key={bar.pt} className={`tok__row${ours ? " tok__row--ours" : ""}`}>
              <p className="tok__label">
                {label}
                <span>{who}</span>
              </p>
              <div className="tok__track" aria-hidden="true">
                <span className="tok__seg tok__seg--arith" style={{ width: pct(s.arith) }} />
                <span className="tok__seg tok__seg--moving" style={{ width: pct(s.moving) }} />
              </div>
              <p className="tok__value">
                <b>{bar.total} mJ</b>
                <span>
                  {watts} W at {D.tokS} tok/s
                </span>
              </p>
              <p className="sr-only">
                {bar.total} millijoules per token: {s.arith.toFixed(1)} for the arithmetic and {s.moving.toFixed(1)} for
                moving the weights, KV cache and state.
              </p>
            </li>
          );
        })}
      </ul>

      <figcaption className="tok__foot">
        <span className="tok__key" aria-hidden="true">
          <span>
            <i className="tok__seg--arith" /> Arithmetic
          </span>
          <span>
            <i className="tok__seg--moving" /> Moving weights, KV cache and state
          </span>
        </span>
        <span className="tok__method">
          Batch 1, {D.tokS} tokens a second, {D.ctx} tokens of context. Every figure is sourced in the study.{" "}
          <Link href={BONSAI} className="link">
            Read the study
          </Link>
        </span>
      </figcaption>
    </figure>
  );
}
