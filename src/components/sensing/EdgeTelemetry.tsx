"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionEnabled } from "@/components/silicon/fx/useMotionEnabled";

/* The sensing page's live demo (src/app/sensing/page.tsx, under "Most of the time, nothing happens"): one site sensed two ways. Top lane, a raw stream: a 1080p30 camera's compressed feed
   runs to the cloud every second of the day, so its uplink counter never stops. Bottom lane, event-driven edge: a
   sentinel listens at milliwatts, wakes only when the signal changes, and sends one compact event. One animation
   loop draws both lanes and the counters straight into the DOM (no React render per frame); it stops off-screen,
   and under reduced motion the lanes hold still and only the button wakes the edge lane. */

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

/* A noisy, always-busy waveform scrolling left with time. */
function rawPath(t: number) {
  let d = "";
  for (let x = 0; x <= W; x += 4) {
    const p = x * 0.07 + t * 9;
    const y = MID + Math.sin(p) * 13 + Math.sin(p * 2.7 + 1.3) * 7 + Math.sin(p * 6.1 + t * 3) * 4 + Math.sin(p * 13.3) * 3;
    d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`;
  }
  return d;
}

/* Flat at rest; a short burst at the right-hand edge as it wakes, decaying as it drifts left. */
function edgePath(age: number | null) {
  const d = `M0 ${MID}`;
  if (age === null || age > WAKE_MS) return `${d}L${W} ${MID}`;
  const head = W - (age / WAKE_MS) * W * 0.6;
  let path = d;
  for (let x = 4; x <= W; x += 4) {
    const env = Math.max(0, 1 - Math.abs(x - head) / 46) * (1 - age / WAKE_MS);
    path += `L${x} ${(MID - Math.sin(x * 0.55) * 26 * env).toFixed(1)}`;
  }
  return path;
}

export function EdgeTelemetry() {
  const motion = useMotionEnabled();
  const rootRef = useRef<HTMLDivElement>(null);
  const rawRef = useRef<SVGPathElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const rawCountRef = useRef<HTMLSpanElement>(null);
  const edgeCountRef = useRef<HTMLSpanElement>(null);
  const wokeAt = useRef<number | null>(null);
  const sent = useRef({ raw: 0, edge: 0 });
  const nextId = useRef(1);
  const [awake, setAwake] = useState(false);
  const [events, setEvents] = useState<EdgeEvent[]>([]);

  const wake = useCallback(() => {
    const kind = KINDS[(nextId.current - 1) % KINDS.length];
    wokeAt.current = performance.now();
    sent.current.edge += EVENT_BYTES;
    if (edgeCountRef.current) edgeCountRef.current.textContent = fmtBytes(sent.current.edge);
    const id = nextId.current++;
    const t = new Date().toISOString().slice(11, 19);
    setEvents((list) => [{ id, t, type: kind.type, node: kind.node, conf: 0.88 + ((id * 37) % 11) / 100 }, ...list].slice(0, 3));
    setAwake(true);
  }, []);

  // Back to dormant once the burst has passed.
  useEffect(() => {
    if (!awake) return;
    const timer = window.setTimeout(() => setAwake(false), WAKE_MS);
    return () => window.clearTimeout(timer);
  }, [awake, events]);

  // The animation loop and the automatic wakes; off-screen, in a hidden tab or under reduced motion, both rest.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !motion) return;
    let frame = 0;
    let visible = true;
    let last = performance.now();
    let sinceAuto = AUTO_EVERY_MS - 1800; // the first wake comes soon after load

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      sent.current.raw += RAW_BYTES_PER_S * dt;
      sinceAuto += dt * 1000;
      if (sinceAuto >= AUTO_EVERY_MS) {
        sinceAuto = 0;
        wake();
      }
      rawRef.current?.setAttribute("d", rawPath(now / 1000));
      edgeRef.current?.setAttribute("d", edgePath(wokeAt.current === null ? null : now - wokeAt.current));
      if (rawCountRef.current) rawCountRef.current.textContent = fmtBytes(sent.current.raw);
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
  }, [motion, wake]);

  // Under reduced motion the button still draws the burst, held still.
  useEffect(() => {
    if (motion) return;
    edgeRef.current?.setAttribute("d", edgePath(awake ? WAKE_MS * 0.25 : null));
  }, [motion, awake]);

  return (
    <div ref={rootRef} className="tele band-night">
      <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
      <div className="tele__inner">
        <p className="tele__bar">
          <span>Live telemetry · one site, two pipelines</span>
          <span className="tele__live">
            <i aria-hidden /> live demo
          </span>
        </p>

        <div className="tele__lane">
          <p className="tele__head">
            <b>Raw stream → cloud</b>
            <span>1080p30 · ~4 Mb/s · always on</span>
          </p>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path ref={rawRef} d={rawPath(0)} className="tele__raw" />
          </svg>
          <p className="tele__count">
            <span>Uplink sent</span>
            <span ref={rawCountRef}>0 B</span>
          </p>
        </div>

        <div className="tele__lane tele__lane--edge">
          <p className="tele__head">
            <b>Event-driven edge</b>
            <span className="tele__state" data-awake={awake || undefined} aria-live="polite">
              <i aria-hidden />
              {awake ? "Awake · change detected" : "Dormant · sentinel listening"}
            </span>
          </p>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path ref={edgeRef} d={edgePath(null)} className="tele__edge" />
          </svg>
          <p className="tele__count tele__count--edge">
            <span>Uplink sent</span>
            <span ref={edgeCountRef}>0 B</span>
          </p>

          <div className="tele__log">
            <p className="tele__log-head">
              <span>Events emitted</span>
              <button type="button" className="tele__inject" onClick={wake}>
                Inject a signal change
              </button>
            </p>
            <ul>
              {events.length === 0 && <li className="tele__quiet">Quiet. Nothing has changed, so nothing is sent.</li>}
              {events.map((e) => (
                <li key={e.id}>
                  <span className="tele__dim">{e.t}</span>
                  <span className="tele__type">{e.type}</span>
                  <span>node={e.node}</span>
                  <span>conf={e.conf.toFixed(2)}</span>
                  <span className="tele__dim">{EVENT_BYTES} B</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
