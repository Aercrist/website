"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { m } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;
const HIDDEN = { opacity: 0, y: 14 };
const SHOWN = { opacity: 1, y: 0 };

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function motionSnapshot() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function serverSnapshot() {
  return false;
}

export function useMotionEnabled() {
  return useSyncExternalStore(subscribe, motionSnapshot, serverSnapshot);
}

function isPastViewportBottom(node: Element) {
  return node.getBoundingClientRect().top < window.innerHeight;
}

/**
 * Becomes true once `ref` intersects the viewport (8% inset from the bottom)
 * or its top is already above the viewport bottom — including after a jump
 * that skipped the intersection band. Stays true and stops listening.
 */
export function useRevealed(ref: RefObject<Element | null>) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let stopped = false;

    const detach = () => {
      if (stopped) return;
      stopped = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };

    const reveal = () => {
      if (stopped) return;
      detach();
      setRevealed(true);
    };

    const check = () => {
      frame = 0;
      const node = ref.current;
      if (!node || stopped) return;
      if (isPastViewportBottom(node)) reveal();
    };

    const schedule = () => {
      if (stopped || frame) return;
      frame = requestAnimationFrame(check);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (stopped) return;
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return detach;
  }, [ref]);

  return revealed;
}

function RevealMotion({
  children,
  className,
  delay,
}: {
  children: ReactNode;
  className?: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const revealed = useRevealed(ref);
  return (
    <m.div
      ref={ref}
      className={className}
      initial={HIDDEN}
      animate={revealed ? SHOWN : HIDDEN}
      transition={{ duration: 0.65, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const on = useMotionEnabled();
  if (!on) return <div className={className}>{children}</div>;
  return (
    <RevealMotion className={className} delay={delay}>
      {children}
    </RevealMotion>
  );
}
