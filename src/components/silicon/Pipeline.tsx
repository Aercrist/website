import { Mark } from "@/components/silicon/Mark";
import { Ticks } from "@/components/silicon/fx/chrome";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { cn } from "@/lib/silicon/cn";

/* Each core passes through four stages, one quarter each, and a new core starts every quarter.
   Once the pipeline is full, every stage is busy and one core ships every three months. */
const STAGES = [
  { label: "Model", className: "border border-si-teal bg-si-teal/10 text-si-fg" },
  { label: "Design", className: "bg-si-teal/50 text-si-fg" },
  { label: "Tape-out", className: "bg-si-accent text-white" },
  { label: "Silicon", className: "bg-si-cta text-si-ink" },
];

const QUARTERS = 7;
const CORES = Array.from({ length: QUARTERS }, (_, index) => index);
const FULL_FROM = STAGES.length - 1;

// One sweep crosses all the quarters. Each shipped core flashes as the playhead passes it.
const SWEEP_SECONDS = QUARTERS * 2;

const ROW = "h-6 sm:h-8";

function percent(quarters: number) {
  return `${(quarters / QUARTERS) * 100}%`;
}

function Timeline() {
  return (
    <div className="flex gap-2 sm:gap-4">
      <div className="w-11 shrink-0 font-mono text-[11px] text-si-muted sm:w-16">
        <div className="h-6" />
        <div className="h-6" />
        <div className="grid gap-1 sm:gap-1.5">
          {CORES.map((core) => (
            <div key={core} className={cn(ROW, "flex items-center")}>
              Core {core + 1}
            </div>
          ))}
        </div>
        <div className="mt-3 flex h-10 items-center text-si-fg sm:h-12">Ships</div>
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 bg-si-cta/[0.06]"
          style={{ left: percent(FULL_FROM) }}
        />

        <div className="relative h-6" style={{ marginLeft: percent(FULL_FROM) }}>
          <div className="absolute inset-x-1 top-1/2 h-px bg-si-accent/60" />
          <div className="absolute top-1/2 left-1 h-2 w-px -translate-y-1/2 bg-si-accent/60" />
          <div className="absolute top-1/2 right-1 h-2 w-px -translate-y-1/2 bg-si-accent/60" />
          <p className="relative mx-auto w-fit bg-white px-1.5 font-mono text-[10px] leading-6 tracking-[0.12em] whitespace-nowrap text-si-accent uppercase">
            Every stage busy
          </p>
        </div>

        <div className="grid h-6 grid-cols-7">
          {CORES.map((quarter) => (
            <span key={quarter} className="text-center font-mono text-[10px] leading-6 tracking-[0.12em] text-si-muted sm:text-[11px]">
              Q{quarter + 1}
            </span>
          ))}
        </div>

        <div className="grid gap-1 sm:gap-1.5">
          {CORES.map((core) => (
            <div key={core} className={cn(ROW, "grid grid-cols-7 gap-0.5")}>
              {STAGES.map((stage, step) => {
                const column = core + step;
                if (column >= QUARTERS) return null;
                return (
                  <span
                    key={stage.label}
                    className={cn(
                      "flex min-w-0 items-center justify-center overflow-hidden font-mono text-[10px] tracking-[0.08em] uppercase",
                      stage.className,
                    )}
                    style={{ gridColumnStart: column + 1 }}
                  >
                    <span className="hidden truncate px-1 md:inline">{stage.label}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-3 grid h-10 grid-cols-7 sm:h-12">
          {CORES.map((quarter) => {
            const core = quarter - FULL_FROM;
            if (core < 0) return <span key={quarter} />;
            return (
              <span key={quarter} className="flex items-center justify-center gap-2">
                <span
                  className="si-ship si-anim inline-flex size-7 shrink-0 items-center justify-center bg-si-fg font-mono text-[11px] text-si-cta sm:size-8"
                  style={{
                    animationDelay: `${((quarter + 1) / QUARTERS) * SWEEP_SECONDS}s`,
                    animationDuration: `${SWEEP_SECONDS}s`,
                  }}
                >
                  <span className="sm:hidden">{core + 1}</span>
                  <Mark name="die" className="hidden size-4 sm:block" />
                </span>
                <span className="hidden font-mono text-[11px] whitespace-nowrap text-si-fg lg:inline">
                  Core {core + 1}
                </span>
              </span>
            );
          })}
        </div>

        <div
          aria-hidden
          className="si-sweep si-anim pointer-events-none absolute inset-0"
          style={{ animationDuration: `${SWEEP_SECONDS}s` }}
        >
          <span className="absolute inset-y-0 right-full w-24 bg-[linear-gradient(to_right,transparent,rgba(0,190,117,0.14))]" />
          <span className="absolute inset-y-0 left-0 w-px bg-si-cta shadow-[0_0_10px_rgba(0,190,117,0.8)]" />
        </div>
      </div>
    </div>
  );
}

export function Pipeline() {
  return (
    <figure className="relative mt-12 border border-si-line bg-white p-4 sm:p-6 md:p-8">
      <Ticks className="text-si-accent/70" />
      <PauseScope className="relative z-10">
        <div aria-hidden>
          <Timeline />
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-si-line pt-5 text-xs text-si-muted">
            {STAGES.map((stage) => (
              <span key={stage.label} className="inline-flex items-center gap-2">
                <span className={cn("size-3", stage.className)} />
                {stage.label}
              </span>
            ))}
            <span className="sm:ml-auto">Illustrative.</span>
          </div>
        </div>
      </PauseScope>
      <figcaption className="relative z-10 mt-5 text-lg font-light tracking-[-0.01em] text-balance text-si-fg md:text-xl">
        Every stage stays busy, so a new core ships every three months.
        <span className="sr-only">
          {" "}
          Diagram: seven cores over seven quarters. Each core moves through model, design, tape-out and
          silicon, one quarter per stage, and a new core starts every quarter. From the fourth quarter
          on, all four stages are busy at once and one core ships at the end of every quarter.
        </span>
      </figcaption>
    </figure>
  );
}
