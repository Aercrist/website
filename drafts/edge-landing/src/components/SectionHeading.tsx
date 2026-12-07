import type { ReactNode } from "react";

/** Eyebrow, headline and lead: the same rhythm at the top of every section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  tone = "light",
  align = "left",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
}) {
  const dark = tone === "dark";
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className={`font-mono text-xs font-medium uppercase tracking-[0.18em] ${dark ? "text-event-bright" : "text-signal"}`}>
        {eyebrow}
      </p>
      <h2 id={id} className={`mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl ${dark ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {lead && <p className={`mt-4 text-lg leading-relaxed text-pretty ${dark ? "text-slate-300" : "text-ink-2"}`}>{lead}</p>}
    </div>
  );
}
