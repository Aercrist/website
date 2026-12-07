import { BRAND } from "../lib/brand";

/** The mark: a flat line that wakes into one spike, the whole idea in a glyph. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-ink" />
      <path
        d="M6 20h5l3-9 4 13 3-7h5"
        fill="none"
        className="stroke-event-bright"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <a href="#top" className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
      <LogoMark />
      <span className={`text-[15px] font-semibold tracking-tight ${tone === "light" ? "text-ink" : "text-white"}`}>
        {BRAND.name}
      </span>
    </a>
  );
}
