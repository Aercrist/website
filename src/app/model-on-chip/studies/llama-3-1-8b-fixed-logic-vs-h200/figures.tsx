import type { BandRow } from "./data";
import { batchBands, costBands, energyBands } from "./data";

/* Ratio bands on a log scale, drawn with the same bar row as the other posts.
   The dot is the median, the bar is P10 to P90, and the thin line with caps is
   P5 to P95 where that tail was reported. */

function at(value: number, min: number, max: number) {
  const t = (Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
  return `${(t * 100).toFixed(2)}%`;
}

function BandChart({
  rows,
  min,
  max,
  ticks,
  summary,
}: {
  rows: BandRow[];
  min: number;
  max: number;
  ticks: number[];
  summary: string;
}) {
  const widest = rows.reduce((a, row) => (row.label.length > a.length ? row.label : a), "00.0x");
  return (
    <div role="img" aria-label={summary}>
      <ul className="post-bars">
        {rows.map((row) => {
          const color = row.hi ? "var(--color-accent)" : "var(--color-muted)";
          const tail = row.p5 != null && row.p95 != null;
          return (
            <li key={row.name} className="post-bar">
              <span className="post-bar__name">
                {row.name}
                <small>{row.sub}</small>
              </span>
              <span className="post-bar__track" style={{ minHeight: 44 }}>
                <span style={{ position: "relative", flex: "1 1 auto", alignSelf: "stretch", minWidth: 0 }}>
                  {ticks.map((tick) => (
                    <span
                      key={tick}
                      aria-hidden
                      style={{
                        position: "absolute",
                        left: at(tick, min, max),
                        top: 0,
                        bottom: 0,
                        width: 1,
                        background: "var(--color-rule)",
                      }}
                    />
                  ))}
                  {tail ? (
                    <span
                      aria-hidden
                      style={{
                        position: "absolute",
                        left: at(row.p5 as number, min, max),
                        width: `calc(${at(row.p95 as number, min, max)} - ${at(row.p5 as number, min, max)})`,
                        top: "50%",
                        height: 2,
                        background: color,
                        transform: "translateY(-50%)",
                      }}
                    >
                      <span style={{ position: "absolute", left: 0, top: -6, width: 2, height: 14, background: color }} />
                      <span style={{ position: "absolute", right: 0, top: -6, width: 2, height: 14, background: color }} />
                    </span>
                  ) : null}
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: at(row.p10, min, max),
                      width: `calc(${at(row.p90, min, max)} - ${at(row.p10, min, max)})`,
                      top: "50%",
                      height: 14,
                      marginTop: -7,
                      borderRadius: 4,
                      background: color,
                    }}
                  />
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: at(row.median, min, max),
                      top: "50%",
                      width: 10,
                      height: 10,
                      marginLeft: -5,
                      marginTop: -5,
                      borderRadius: "50%",
                      boxSizing: "border-box",
                      background: "var(--color-surface)",
                      border: `2px solid ${color}`,
                    }}
                  />
                </span>
                <span className="post-bar__value">{row.label}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="post-bar" aria-hidden>
        <span className="post-bar__name">
          <small>log scale</small>
        </span>
        <span className="post-bar__track" style={{ minHeight: 22, borderLeftColor: "transparent" }}>
          <span style={{ position: "relative", flex: "1 1 auto", minWidth: 0, height: 18 }}>
            {ticks.map((tick) => (
              <span
                key={tick}
                style={{
                  position: "absolute",
                  left: at(tick, min, max),
                  top: 0,
                  transform: "translateX(-50%)",
                  color: "var(--color-muted)",
                  fontFamily: "var(--font-outlier)",
                  fontSize: "var(--text-xs)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {tick}x
              </span>
            ))}
          </span>
          <span className="post-bar__value" style={{ visibility: "hidden" }}>
            {widest}
          </span>
        </span>
      </div>
    </div>
  );
}

export function EnergyRatioBands() {
  return (
    <BandChart
      summary="Energy per token of the selected chip design. Corrected medians are 24.2x against one H200 and 24.6x against one MI300X. Uncorrected medians are 94.3x and 95.7x."
      rows={energyBands}
      min={8}
      max={230}
      ticks={[10, 30, 100]}
    />
  );
}

export function CostRatioBands() {
  return (
    <BandChart
      summary="Cost per million tokens. The median is 4.05x against one H200 and 2.46x against one MI300X. Above 1x the chip costs less."
      rows={costBands}
      min={0.7}
      max={18}
      ticks={[1, 2, 5, 10]}
    />
  );
}

export function BatchTrendChart() {
  return (
    <BandChart
      summary="Uncorrected energy ratio at batch 1, 8 and 32 against one H200. Medians are 94.3x, 31.1x and 17.8x."
      rows={batchBands}
      min={6}
      max={230}
      ticks={[10, 30, 100]}
    />
  );
}
