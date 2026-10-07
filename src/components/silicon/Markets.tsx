"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { m } from "motion/react";
import { useMotionEnabled, useRevealed } from "@/components/silicon/fx/Reveal";
import { spotMove } from "@/components/silicon/fx/spot";

const MARKETS = [
  {
    index: "01",
    src: "/silicon/story-platform.jpg",
    alt: "Illustration of a small aircraft with a sensor pod under its fuselage",
    audience: "For drone and airframe makers",
    title: "Drones and other aircraft",
    body: "Run detection, navigation and sensor processing on board, so the aircraft keeps working when GPS is jammed or the link drops. Every watt the AI saves goes back into flight time and payload.",
    href: "/applications#drones",
    cta: "Drone applications",
  },
  {
    index: "02",
    src: "/silicon/gallery/leak-detection.jpg",
    alt: "Illustration of a drone with a microphone array beside a gas pipeline at dusk",
    audience: "For pipeline, midstream, LNG and upstream operators",
    title: "Acoustic gas-leak detection",
    body: "A drone listens for the ultrasonic hiss of escaping gas and pinpoints the leak on board, during the flight.",
    href: "/leak-detection",
    cta: "How leak detection works",
  },
];


const EASE = [0.16, 1, 0.3, 1] as const;
const HIDDEN = { opacity: 0, y: 14 };
const SHOWN = { opacity: 1, y: 0 };

function TileMotion({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const revealed = useRevealed(ref);
  return (
    <m.li
      ref={ref}
      className="min-w-0"
      initial={HIDDEN}
      animate={revealed ? SHOWN : HIDDEN}
      transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }}
    >
      {children}
    </m.li>
  );
}

export function Markets() {
  const play = useMotionEnabled();

  return (
    <ul className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-2">
      {MARKETS.map((market, index) => {
        const card = (
          <Link
            href={market.href}
            onPointerMove={spotMove}
            className="si-spotlight group relative flex min-h-[26rem] min-w-0 flex-col justify-end overflow-hidden border border-white/15 transition-colors duration-300 hover:border-si-cta md:min-h-[30rem]"
          >
            <Image
              src={market.src}
              alt={market.alt}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
            />
            <div className="relative z-20 bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.78)_55%,rgba(0,0,0,0.35)_82%,transparent_100%)] px-5 pt-28 pb-6 md:px-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-si-teal">
                {market.audience}
              </p>
              <h3 className="mt-2 text-2xl font-medium text-white md:text-3xl">{market.title}</h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-white/90 md:text-base">
                {market.body}
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-si-cta">
                {market.cta}
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                >
                  →
                </span>
              </p>
            </div>
            <span aria-hidden className="pointer-events-none absolute inset-1.5 z-30 border border-white/25" />
            <span className="si-spot" aria-hidden />
            <p className="absolute top-3 left-3 z-30 bg-[#05110D]/80 px-1.5 py-1 font-mono text-[11px] tracking-[0.16em] text-si-paper">
              {market.index}
            </p>
          </Link>
        );

        if (!play) {
          return (
            <li key={market.title} className="min-w-0">
              {card}
            </li>
          );
        }
        return (
          <TileMotion key={market.title} index={index}>
            {card}
          </TileMotion>
        );
      })}
    </ul>
  );
}
