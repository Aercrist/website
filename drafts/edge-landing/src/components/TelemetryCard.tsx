import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../lib/motion";

/* The hero card: the same scene sensed two ways. Top lane, a raw stream: a 1080p30 camera's compressed feed runs
   to the cloud every second of the day, so its uplink counter never stops. Bottom lane, event-driven edge: a
   sentinel listens at near-zero cost, wakes only when the signal changes, and sends one compact metadata event.
   One animation loop draws both lanes and the counters straight into the DOM (no React render per frame); it
   pauses off-screen, and under reduced motion the lanes hold still and only a click wakes the edge lane. */

const W = 400;
const H = 72;
const MID = H / 2;
const RAW_BYTES_PER_S = 500_000; // ~4 Mb/s: a compressed 1080p30 stream
const EVENT_BYTES = 64;
const AUTO_EVERY_MS = 5200;
const WAKE_MS = 1600;

type EdgeEvent = { id: number; t: string; type: string; node: string; conf: number };

const KINDS = [
  { type: "vibration.anomaly", node: "pump-07" },
  { type: "acoustic.leak", node: "main-12" },
  { type: "motion.intrusion", node: "gate-03" },
  { type: "thermal.drift", node: "drive-21" },
];

function fmtBytes(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} GB`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)} MB`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} kB`;
  return `${Math.round(n)} B`;
}

/** A noisy, always-busy waveform scrolling left with time. */
function rawPath(t: number) {
  let d = "";
  for (let x = 0; x <= W; x += 4) {
    const p = x * 0.07 + t * 9;
    const y =
      MID +
      Math.sin(p) * 13 +
      Math.sin(p * 2.7 + 1.3) * 7 +
      Math.sin(p * 6.1 + t * 3) * 4 +
      Math.sin(p * 13.3) * 3;
    d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`;
  }
  return d;
}

/** Flat at rest; a short burst at the right-hand edge as it wakes, decaying as it scrolls away. */
function edgePath(age: number | null) {
  let d = `M0 ${MID}`;
  if (age === null || age > WAKE_MS) return `${d}L${W} ${MID}`;
  const head = W - (age / WAKE_MS) * W * 0.6; // the burst drifts left as it ages
  for (let x = 4; x <= W; x += 4) {
    const dist = Math.abs(x - head);
    const env = Math.max(0, 1 - dist / 46) * (1 - age / WAKE_MS);
    const y = MID - Math.sin(x * 0.55) * 26 * env;
    d += `L${x} ${y.toFixed(1)}`;
  }
  return d;
}

export function TelemetryCard() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const rawRef = useRef<SVGPathElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const rawCountRef = useRef<HTMLSpanElement>(null);
  const edgeCountRef = useRef<HTMLSpanElement>(null);
  const wokeAt = useRef<number | null>(null);
  const bytesSent = useRef({ raw: 0, edge: 0 });
  const nextId = useRef(1);
  const [awake, setAwake] = useState(false);
  const [events, setEvents] = useState<EdgeEvent[]>([]);

  const wake = useCallback(() => {
    const kind = KINDS[(nextId.current - 1) % KINDS.length];
    const now = performance.now();
    wokeAt.current = now;
    bytesSent.current.edge += EVENT_BYTES;
    if (edgeCountRef.current) edgeCountRef.current.textContent = fmtBytes(bytesSent.current.edge);
    const stamp = new Date().toISOString().slice(11, 19);
    const id = nextId.current++;
    setEvents((list) => [{ id, t: stamp, type: kind.type, node: kind.node, conf: 0.88 + ((id * 37) % 11) / 100 }, ...list].slice(0, 3));
    setAwake(true);
  }, []);

  // Drop back to dormant once the burst has passed.
  useEffect(() => {
    if (!awake) return;
    const id = window.setTimeout(() => setAwake(false), WAKE_MS);
    return () => window.clearTimeout(id);
  }, [awake, events]);

  // The animation loop and the automatic wakes; off-screen or under reduced motion, both rest.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (reduced) {
      rawRef.current?.setAttribute("d", rawPath(0));
      edgeRef.current?.setAttribute("d", edgePath(null));
      return;
    }
    let frame = 0;
    let visible = true;
    let last = performance.now();
    let sinceAuto = AUTO_EVERY_MS - 1800; // the first wake comes soon after load

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      bytesSent.current.raw += RAW_BYTES_PER_S * dt;
      sinceAuto += dt * 1000;
      if (sinceAuto >= AUTO_EVERY_MS) {
        sinceAuto = 0;
        wake();
      }
      rawRef.current?.setAttribute("d", rawPath(now / 1000));
      const age = wokeAt.current === null ? null : now - wokeAt.current;
      edgeRef.current?.setAttribute("d", edgePath(age));
      if (rawCountRef.current) rawCountRef.current.textContent = fmtBytes(bytesSent.current.raw);
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) {
        visible = true;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && visible) {
        visible = false;
        cancelAnimationFrame(frame);
      }
    });
    observer.observe(root);
    frame = requestAnimationFrame(tick);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced, wake]);

  // Under reduced motion a click still draws the burst, held still.
  useEffect(() => {
    if (reduced && awake) edgeRef.current?.setAttribute("d", edgePath(WAKE_MS * 0.25));
    if (reduced && !awake) edgeRef.current?.setAttribute("d", edgePath(null));
  }, [reduced, awake]);

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-night-rule bg-night text-slate-200 shadow-[0_30px_80px_-40px_rgb(15_23_42/0.6)]"
    >
      <div aria-hidden="true" className="bg-grid-night pointer-events-none absolute inset-0" />
      <div className="relative">
        <div className="flex items-center justify-between border-b border-night-rule px-5 py-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">Live telemetry · one site, two pipelines</p>
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-event-bright" aria-hidden="true" />
            live demo
          </span>
        </div>

        {/* Raw stream */}
        <div className="border-b border-night-rule px-5 pt-4 pb-3">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-semibold text-white">Raw stream → cloud</p>
            <p className="font-mono text-[11px] text-slate-400">1080p30 · ~4 Mb/s · always on</p>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
            <path ref={rawRef} d={rawPath(0)} fill="none" stroke="rgb(148 163 184)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-1 flex items-center justify-between font-mono text-xs">
            <span className="text-slate-400">Uplink sent</span>
            <span ref={rawCountRef} className="tabular-nums text-amber-300">0 B</span>
          </div>
        </div>

        {/* Event-driven edge */}
        <div className="px-5 pt-4 pb-4">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-semibold text-white">Event-driven edge</p>
            <p className="flex items-center gap-2 font-mono text-[11px]" aria-live="polite">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {awake && !reduced && <span className="absolute inline-flex h-full w-full animate-wake rounded-full bg-event-bright" />}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${awake ? "bg-event-bright" : "bg-slate-600"}`} />
              </span>
              <span className={awake ? "text-event-bright" : "text-slate-400"}>{awake ? "Awake · change detected" : "Dormant · sentinel listening"}</span>
            </p>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
            <path ref={edgeRef} d={edgePath(null)} fill="none" stroke="var(--color-event-bright)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-1 flex items-center justify-between font-mono text-xs">
            <span className="text-slate-400">Uplink sent</span>
            <span ref={edgeCountRef} className="tabular-nums text-event-bright">0 B</span>
          </div>

          <div className="mt-4 rounded-lg border border-night-rule bg-night-2/80">
            <div className="flex items-center justify-between border-b border-night-rule px-3 py-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">Events emitted</p>
              <button
                type="button"
                onClick={wake}
                className="rounded-md border border-slate-600 px-2.5 py-1 font-mono text-[11px] text-white transition-colors hover:border-event-bright hover:text-event-bright focus-visible:outline-2 focus-visible:outline-event-bright"
              >
                Inject a signal change
              </button>
            </div>
            <ul className="min-h-[6.25rem] divide-y divide-night-rule font-mono text-[11px] leading-relaxed">
              {events.length === 0 && <li className="px-3 py-2 text-slate-500">Quiet. Nothing has changed, so nothing is sent.</li>}
              {events.map((e) => (
                <li key={e.id} className="flex flex-wrap gap-x-3 px-3 py-1.5 text-slate-300">
                  <span className="text-slate-500">{e.t}</span>
                  <span className="text-event-bright">{e.type}</span>
                  <span>node={e.node}</span>
                  <span>conf={e.conf.toFixed(2)}</span>
                  <span className="text-slate-500">{EVENT_BYTES} B</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
