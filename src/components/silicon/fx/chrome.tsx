import type { ReactNode } from "react";
import { cn } from "@/lib/silicon/cn";

export const h2Class =
  "mt-4 max-w-[12em] text-[clamp(2.25rem,4.2vw,3.5rem)] font-light leading-[1.06] tracking-[-0.03em] text-balance";

export function Shell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative mx-auto w-full max-w-[76rem] px-5 sm:px-6", className)}>
      {children}
    </div>
  );
}

export function Eyebrow({
  index,
  children,
  tone = "light",
}: {
  index?: string;
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  const toneClass = tone === "dark" ? "text-si-teal" : "text-si-accent";
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.22em]",
        toneClass,
      )}
    >
      {index ? <span className={tone === "dark" ? "text-si-cta" : "text-si-fg"}>{index}</span> : null}
      {index ? (
        <span aria-hidden className="opacity-70">
          —
        </span>
      ) : null}
      <span>{children}</span>
      <span aria-hidden className="h-px w-10 bg-current opacity-50" />
    </p>
  );
}

function Plus({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("absolute size-2.5", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
    </span>
  );
}

export function Ticks({ className = "text-si-teal" }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <Plus className="left-1.5 top-1.5" />
      <Plus className="right-1.5 top-1.5" />
      <Plus className="bottom-1.5 left-1.5" />
      <Plus className="bottom-1.5 right-1.5" />
    </span>
  );
}
