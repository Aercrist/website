import type { CSSProperties } from "react";
import { Ticks } from "@/components/silicon/fx/chrome";

/* One decode step of DeepSeek-V4.1-Flash on 4 x GB300, split by what the critical path is doing.
   The total (3.30 ms) is Baseten's measurement; the split is our calibrated model's attribution. */

export type StepPart = { name: string; ms: number; tone: "wait" | "link" | "mem" | "math" };

export function StepSplit({ parts, total, title, note }: { parts: StepPart[]; total: number; title: string; note: string }) {
  return (
    <figure className="post-step">
      <Ticks />
      <p className="post-step__title">{title}</p>
      <div className="post-step__bar" role="img" aria-label={parts.map((p) => `${p.name}: ${p.ms.toFixed(2)} ms`).join(", ")}>
        {parts.map((part) => (
          <span
            key={part.name}
            className={`post-step__seg post-step__seg--${part.tone}`}
            style={{ "--w": (part.ms / total).toFixed(4) } as CSSProperties}
          />
        ))}
      </div>
      <dl className="post-step__keys">
        {parts.map((part) => (
          <div key={part.name}>
            <dt>
              <span className={`post-step__key post-step__seg--${part.tone}`} aria-hidden />
              {part.name}
            </dt>
            <dd>
              {part.ms.toFixed(2)} ms <small>{Math.round((100 * part.ms) / total)}%</small>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption className="post-step__note">{note}</figcaption>
    </figure>
  );
}
