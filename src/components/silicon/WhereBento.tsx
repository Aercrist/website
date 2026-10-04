"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { m } from "motion/react";
import { useMotionEnabled, useRevealed } from "@/components/silicon/fx/Reveal";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

const WHERE = [
  {
    src: "/silicon/gallery/drone-inspect.jpg",
    alt: "Illustration of a drone in flight",
    title: "Drones and defence",
    body: "Drones and counter-drone systems that have to decide in flight or on a mast, without a link back to base.",
  },
  {
    src: "/silicon/gallery/livestock.jpg",
    alt: "Illustration of a small sensor on a fence post at dusk",
    title: "Field and environmental sensing",
    body: "Sensors in fields, forests and remote sites that run on very little power and wake only when something happens.",
  },
  {
    src: "/silicon/gallery/buildings.jpg",
    alt: "Illustration of a sensor on a corridor ceiling",
    title: "Buildings and infrastructure",
    body: "Sensors in buildings, bridges and other structures that report a condition instead of streaming raw data.",
  },
  {
    src: "/silicon/gallery/sports.jpg",
    alt: "Illustration of a shoe and a helmet with built-in electronics",
    title: "Wearables and health",
    body: "Wearables and health devices that keep personal data on the device and make a small battery last.",
  },
  {
    src: "/silicon/gallery/mining.jpg",
    alt: "Illustration of a sensor mounted on a tunnel wall",
    title: "Industrial and utilities",
    body: "Machines and utility networks that listen for the early signs of a failure and warn the operator on the spot.",
  },
  {
    src: "/silicon/gallery/space.jpg",
    alt: "Illustration of a spacecraft module",
    title: "Space",
    body: "Satellites and payloads that check their own health and decide what to send down over a limited link.",
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;
const HIDDEN = { opacity: 0, y: 14 };
const SHOWN = { opacity: 1, y: 0 };

function indexLabel(index: number) {
  return String(index + 1).padStart(2, "0");
}

function WhereTileMotion({
  className,
  index,
  children,
}: {
  className: string;
  index: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const revealed = useRevealed(ref);
  return (
    <m.li
      ref={ref}
      className={className}
      onPointerMove={spotMove}
      initial={HIDDEN}
      animate={revealed ? SHOWN : HIDDEN}
      transition={{ duration: 0.6, delay: index * 0.05, ease: EASE }}
    >
      {children}
    </m.li>
  );
}

export function WhereBento() {
  const play = useMotionEnabled();

  return (
    <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[minmax(20.5rem,1fr)_minmax(20.5rem,1fr)_auto]">
      {WHERE.map((item, index) => {
        const feature = index === 0;
        const card = (
          <>
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={
                feature
                  ? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 66vw"
                  : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
              }
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transform-none motion-reduce:transition-none"
            />
            <div className="absolute inset-x-0 bottom-0 z-20 bg-[linear-gradient(to_top,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.72)_45%,rgba(0,0,0,0.3)_75%,transparent_100%)] px-5 pt-24 pb-5">
              <h3 className="text-xl font-medium text-white md:text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/90">{item.body}</p>
            </div>
            <span aria-hidden className="pointer-events-none absolute inset-1.5 z-30 border border-white/25" />
            <span
              aria-hidden
              className="pointer-events-none absolute top-1 left-1 z-30 text-si-cta opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
            >
              <span className="absolute top-0 left-0 h-2.5 w-px bg-current" />
              <span className="absolute top-0 left-0 h-px w-2.5 bg-current" />
            </span>
            <span className="si-spot" aria-hidden />
            <p className="absolute top-3 left-3 z-30 bg-[#05110D]/80 px-1.5 py-1 font-mono text-[11px] tracking-[0.16em] text-si-paper">
              {indexLabel(index)}
            </p>
          </>
        );
        const className = cn(
          "si-spotlight group relative min-h-[18rem] min-w-0 overflow-hidden border border-white/15 transition-colors duration-300 hover:border-si-cta",
          feature && "sm:min-h-[22rem] lg:col-span-2 lg:row-span-2 lg:min-h-0",
          !feature && "lg:min-h-[20.5rem]",
        );

        if (!play) {
          return (
            <li key={item.src} className={className} onPointerMove={spotMove}>
              {card}
            </li>
          );
        }

        return (
          <WhereTileMotion key={item.src} className={className} index={index}>
            {card}
          </WhereTileMotion>
        );
      })}
    </ul>
  );
}
