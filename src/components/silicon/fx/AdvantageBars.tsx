import { cn } from "@/lib/silicon/cn";

type Weights = { power: number; speed: number; capacity: number };

/* The axis is logarithmic. Its baseline is the state of the art (×1) and its top is ×1000,
   three decades up. */
const DECADES = 3;
const TICKS = [
  { decades: 1, label: "×10" },
  { decades: 2, label: "×100" },
  { decades: 3, label: "×1000" },
];

const BARS = [
  { key: "power", label: "Power" },
  { key: "speed", label: "Speed" },
  { key: "capacity", label: "Capacity" },
] as const;

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

/* Decades over the state of the art: one (×10) at zero weight, three (×1000) at full weight. */
function decadesOf(weight: number) {
  return 1 + 2 * clamp01(weight);
}

function heightOf(decades: number) {
  return `${(decades / DECADES) * 100}%`;
}

/* The advantage to one significant figure, for the spoken description. */
function spoken(decades: number) {
  const step = 10 ** Math.floor(decades);
  return (Math.round(10 ** decades / step) * step).toLocaleString("en-US");
}

/* Bars that follow the design-space crosshair. Each corner's weight sets its bar on the log
   axis, and the bars glide to each new value unless the reader prefers reduced motion.
   Below md the panel is short enough to sit under the triangle on a phone screen, so the axis
   title runs across the top: up the side it would be taller than the plot. */
export function AdvantageBars({ power, speed, capacity, className }: Weights & { className?: string }) {
  const decades = { power: decadesOf(power), speed: decadesOf(speed), capacity: decadesOf(capacity) };
  const description = `The bars show an advantage over the state of the art of about ${spoken(decades.power)} times for power, ${spoken(decades.speed)} times for speed and ${spoken(decades.capacity)} times for capacity.`;

  return (
    <div
      role="img"
      aria-label={description}
      className={cn(
        "@container grid grid-cols-[auto_auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] border border-si-line bg-si-bg/60 px-3 pt-4 pb-3 max-md:h-38 max-md:grid-cols-[auto_minmax(0,1fr)] max-md:grid-rows-[auto_minmax(0,1fr)_auto] max-md:pt-3",
        className,
      )}
    >
      <span className="mr-1.5 rotate-180 self-center text-[11px] leading-none whitespace-nowrap text-si-muted [writing-mode:vertical-rl] max-md:col-span-2 max-md:mr-0 max-md:mb-3 max-md:rotate-0 max-md:[writing-mode:horizontal-tb]">
        Advantage over state of the art
      </span>

      <div className="relative mr-1.5 w-[5ch] font-mono text-[10px]">
        {TICKS.map((tick) => (
          <span
            key={tick.label}
            className="absolute right-0 translate-y-1/2 leading-none text-si-muted"
            style={{ bottom: heightOf(tick.decades) }}
          >
            {tick.label}
          </span>
        ))}
      </div>

      <div className="relative">
        {TICKS.map((tick) => (
          <span
            key={tick.label}
            className="absolute inset-x-0 h-px translate-y-1/2 bg-si-line"
            style={{ bottom: heightOf(tick.decades) }}
          />
        ))}
        <div className="absolute inset-0 grid grid-cols-3">
          {BARS.map(({ key }) => (
            <div key={key} className="relative mx-auto h-full w-2/5 max-w-6 overflow-hidden">
              <span
                className="absolute inset-0 border-t-2 border-si-fg bg-si-cta transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ transform: `translateY(${(1 - decades[key] / DECADES) * 100}%)` }}
              />
            </div>
          ))}
        </div>
        <span className="absolute inset-x-0 bottom-0 h-px bg-si-fg/45" />
      </div>

      {/* Labels stay centred under their bars; a narrow panel drops the letter-spacing so they fit. */}
      <div className="col-start-3 grid grid-cols-3 pt-2 max-md:col-start-2">
        {BARS.map(({ key, label }) => (
          <span
            key={key}
            className="flex justify-center font-mono text-[10px] leading-none whitespace-nowrap uppercase text-si-fg @min-[14.5rem]:tracking-[0.12em]"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
