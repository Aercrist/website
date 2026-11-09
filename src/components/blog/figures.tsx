import Image from "next/image";
import type { CSSProperties } from "react";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { Ticks } from "@/components/silicon/fx/chrome";

/* Schematics of Google's four eighth-generation TPU systems. They are drawn from what Google has
   disclosed and nothing else: the memory bands scale with HBM capacity, the solid square with
   on-die SRAM, the dashed line marks confidential computing, and 8i Max carries two dies.
   They are diagrams, not layouts. */

export type PackageKind = "8t" | "8i" | "8tx" | "8imax";

const DIE = { x: 40, y: 40, w: 40, h: 40 };

function Band({ y, w }: { y: number; w: number }) {
  return <rect className="pk-mem" x={60 - w / 2} y={y} width={w} height={8} rx={1} />;
}

function Sram({ cx, side }: { cx: number; side: number }) {
  return <rect className="pk-sram" x={cx - side / 2} y={60 - side / 2} width={side} height={side} />;
}

export function PackageGlyph({ kind, live = false }: { kind: PackageKind; live?: boolean }) {
  const training = kind === "8t" || kind === "8tx";
  const band = training ? 54 : 72;
  const sram = training ? 11 : 19;
  const double = kind === "8imax";

  return (
    <svg className="pk" viewBox="0 0 120 120" aria-hidden focusable="false">
      <rect className="pk-sub" x={7} y={7} width={106} height={106} rx={4} />
      <path className="pk-trace" d="M7 60H40M80 60H113M60 7V16M60 104V113" />
      {live ? (
        <>
          <path className="si-trace-pulse si-anim" pathLength={1} d="M7 60H40" />
          <path className="si-trace-pulse si-anim" pathLength={1} d="M113 60H80" style={{ animationDelay: "-2.3s" }} />
        </>
      ) : null}

      {double ? (
        <>
          <Band y={15} w={band} />
          <Band y={26} w={band} />
          <Band y={86} w={band} />
          <Band y={97} w={band} />
          <rect className="pk-die" x={24} y={DIE.y} width={34} height={DIE.h} rx={1} />
          <rect className="pk-die" x={62} y={DIE.y} width={34} height={DIE.h} rx={1} />
          <Sram cx={41} side={sram} />
          <Sram cx={79} side={sram} />
        </>
      ) : (
        <>
          <Band y={24} w={band} />
          <Band y={88} w={band} />
          <rect className="pk-die" x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} rx={1} />
          <Sram cx={60} side={sram} />
        </>
      )}

      {kind === "8tx" ? <rect className="pk-enc" x={16} y={16} width={88} height={88} rx={4} /> : null}
    </svg>
  );
}

const PACKAGES: { kind: PackageKind; name: string; role: string }[] = [
  { kind: "8t", name: "TPU 8t", role: "Training" },
  { kind: "8i", name: "TPU 8i", role: "Reasoning" },
  { kind: "8tx", name: "TPU 8tx", role: "Confidential inference" },
  { kind: "8imax", name: "TPU 8i Max", role: "Long context" },
];

export function HeroPackages() {
  return (
    <PauseScope>
      <ul className="post-pk" aria-label="Google's four eighth-generation TPU systems">
        {PACKAGES.map((pack) => (
          <li key={pack.kind} className="post-pk__cell">
            <Ticks />
            <PackageGlyph kind={pack.kind} live />
            <p className="post-pk__name">{pack.name}</p>
            <p className="post-pk__role">{pack.role}</p>
          </li>
        ))}
      </ul>
      <p className="post-pk__note">Schematics, not layouts. Drawn from Google&apos;s published figures.</p>
    </PauseScope>
  );
}

/* Bars from one baseline. `value` sets the length against `max`; `label` is the text at the tip. */

export type BarRow = { name: string; sub?: string; value: number; label: string; hi?: boolean };

export function Bars({ rows, max, tip }: { rows: BarRow[]; max: number; tip?: string }) {
  return (
    <ul className="post-bars" style={tip ? ({ "--tip": tip } as CSSProperties) : undefined}>
      {rows.map((row) => (
        <li key={row.name + (row.sub ?? "")} className="post-bar" title={`${row.name}: ${row.label}`}>
          <span className="post-bar__name">
            {row.name}
            {row.sub ? <small>{row.sub}</small> : null}
          </span>
          <span className="post-bar__track">
            <span
              className={row.hi ? "post-bar__fill post-bar__fill--hi" : "post-bar__fill"}
              style={{ "--v": (row.value / max).toFixed(4) } as CSSProperties}
            />
            <span className="post-bar__value">{row.label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* A dot plot on a log axis. Each gridline is ten times the one before it. */

export type DotRow = { name: string; sub?: string; value: number; label: string; hi?: boolean };

export function LogDots({
  rows,
  min,
  max,
  ticks,
}: {
  rows: DotRow[];
  min: number;
  max: number;
  ticks: { value: number; label: string }[];
}) {
  const span = Math.log10(max) - Math.log10(min);
  const at = (value: number) => ((Math.log10(value) - Math.log10(min)) / span).toFixed(4);

  return (
    <>
      <ul className="post-dots">
        {rows.map((row) => (
          <li key={row.name} className="post-dot" title={`${row.name}: ${row.label}`}>
            <span className="post-bar__name">
              {row.name}
              {row.sub ? <small>{row.sub}</small> : null}
            </span>
            <span className="post-dot__track" style={{ "--v": at(row.value) } as CSSProperties}>
              <span className="post-dot__line" />
              <span className={row.hi ? "post-dot__mark post-dot__mark--hi" : "post-dot__mark"} />
              <span className="post-dot__value">{row.label}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="post-dots__axis" aria-hidden>
        <span />
        <span className="post-dots__ticks">
          {ticks.map((tick) => (
            <span key={tick.label} style={{ "--v": at(tick.value) } as CSSProperties}>
              {tick.label}
            </span>
          ))}
        </span>
      </div>
    </>
  );
}

export function Legend({ items }: { items: { label: string; hi?: boolean }[] }) {
  return (
    <ul className="post-legend">
      {items.map((item) => (
        <li key={item.label}>
          <span className={item.hi ? "post-key post-key--hi" : "post-key"} aria-hidden />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/* Press photographs of the hardware, served through the image optimiser from each maker's own
   newsroom and credited where they appear. `fit` is "cover" for full-bleed shots and "contain" for
   product cut-outs on a plain ground. */

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  fit?: "cover" | "contain";
  ground?: "dark" | "light";
  position?: string;
};

export function Photos({ photos, wide = false, night = false }: { photos: Photo[]; wide?: boolean; night?: boolean }) {
  return (
    <ul className={["post-photos", wide ? "post-photos--wide" : "", night ? "post-photos--night" : ""].join(" ").trim()}>
      {photos.map((photo) => (
        <li key={photo.src}>
          <figure className="post-photo">
            <div className={photo.ground === "light" ? "post-photo__frame post-photo__frame--light" : "post-photo__frame"}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={wide ? "(max-width: 60rem) 100vw, 1312px" : "(max-width: 60rem) 100vw, 650px"}
                style={{ objectFit: photo.fit ?? "cover", objectPosition: photo.position ?? "center" }}
              />
            </div>
            <figcaption>
              {photo.caption} <span className="post-photo__credit">Image: {photo.credit}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
