"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Idea } from "@/lib/silicon/ideas";
import { cn } from "@/lib/silicon/cn";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function UseCaseCarousel({
  items,
  label,
  tone = "dark",
}: {
  items: Idea[];
  label: string;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const frame = useRef(0);
  const [current, setCurrent] = useState(1);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const total = items.length;

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
    const trackRect = track.getBoundingClientRect();
    let firstFully = -1;
    let bestPartial = 0;
    let bestOverlap = -1;

    slides.forEach((slide, i) => {
      const rect = slide.getBoundingClientRect();
      const fully = rect.left >= trackRect.left - 1 && rect.right <= trackRect.right + 1;
      if (fully && firstFully === -1) firstFully = i;
      const overlap = Math.min(rect.right, trackRect.right) - Math.max(rect.left, trackRect.left);
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestPartial = i;
      }
    });

    const index = firstFully === -1 ? bestPartial : firstFully;
    indexRef.current = index;
    setCurrent(index + 1);
    setAtStart(track.scrollLeft <= 1);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
    const slide = slides[Math.max(0, Math.min(slides.length - 1, index))];
    if (!slide) return;
    const left = slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({
      left,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  const onScroll = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      update();
    });
  }, [update]);

  useEffect(() => {
    update();
    const onResize = () => update();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [update]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToIndex(indexRef.current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToIndex(indexRef.current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToIndex(total - 1);
    }
  }

  const buttonClass = cn(
    "inline-flex size-11 items-center justify-center border transition-colors duration-200 hover:bg-si-cta hover:text-si-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
    light
      ? "border-si-line text-si-fg disabled:hover:text-si-fg"
      : "border-si-hair text-si-paper disabled:hover:text-si-paper",
  );

  return (
    <section aria-roledescription="carousel" aria-label={label} className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p
          aria-live="polite"
          className={cn("font-mono text-xs tracking-[0.14em] tabular-nums", light ? "text-si-muted" : "text-si-mist")}
        >
          {pad(current)} / {pad(total)}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={buttonClass}
            aria-label="Previous example"
            disabled={atStart}
            onClick={() => scrollToIndex(indexRef.current - 1)}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M20 12H4M10 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            className={buttonClass}
            aria-label="Next example"
            disabled={atEnd}
            onClick={() => scrollToIndex(indexRef.current + 1)}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <div className="mb-4 flex gap-1" aria-hidden>
        {items.map((idea, i) => (
          <span
            key={idea.id}
            className={cn("h-px flex-1", i < current ? "bg-si-cta" : light ? "bg-si-line" : "bg-white/20")}
          />
        ))}
      </div>
      <div
        ref={trackRef}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        className={cn(
          "no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-si-cta motion-reduce:scroll-auto",
          !atEnd && "si-edge-fade",
        )}
      >
        {items.map((idea, i) => (
          <article
            key={idea.id}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}: ${idea.title}`}
            className={cn(
              "group w-[85%] shrink-0 snap-start border sm:w-[46%] lg:w-[31%]",
              light ? "border-si-line bg-white" : "border-si-hair bg-si-night-2",
            )}
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={idea.image}
                alt={idea.alt}
                fill
                sizes="(max-width: 639px) 85vw, (max-width: 1023px) 46vw, 31vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
              />
            </div>
            <div className="p-5">
              <p className={cn("font-mono text-[11px] tracking-[0.16em]", light ? "text-si-accent" : "text-si-teal")}>
                {pad(i + 1)}
              </p>
              <h3 className={cn("mt-2 font-medium", light ? "text-si-fg" : "text-si-paper")}>{idea.title}</h3>
              <p className={cn("mt-2 text-sm leading-relaxed", light ? "text-si-muted" : "text-si-mist")}>
                {idea.body}
              </p>
              {idea.link ? (
                <Link
                  href={idea.link.href}
                  className={cn(
                    "mt-3 inline-flex min-h-11 items-center gap-2 text-sm underline-offset-4 hover:underline",
                    light ? "text-si-accent" : "text-si-teal",
                  )}
                >
                  {idea.link.label}
                  <span aria-hidden>→</span>
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
