"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

/* The home page hero. The headline, the line and the button are server-rendered children and stay the page's
   content; behind them a WebGL scene (./scenes/hero.ts) runs on the night ground, under the header.

   The poster (public/images/sensing/hero.webp, a still of the same scene) is always there underneath. The scene
   replaces it only when WebGL works and motion is welcome: under reduced motion three is never fetched, and if
   WebGL is missing, fails or loses its context, the poster simply stays. ?poster=hero freezes the scene at its
   alert for scripts/sensing_posters.mjs, which makes the poster; ?poster=og does the same with the headline
   showing, for the share card. */

const POSTER = "/images/sensing/hero.webp";

function webglAvailable() {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function SensingHero({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sectionNode = section.current;
    const stageNode = stage.current;
    if (!sectionNode || !stageNode || typeof IntersectionObserver === "undefined") return;

    const poster = new URLSearchParams(window.location.search).get("poster");
    const posterMode = poster === "hero" || poster === "og";
    if (posterMode) document.documentElement.dataset.poster = poster;
    if (!posterMode && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!webglAvailable()) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;

    const start = async () => {
      const { startHero } = await import("./hero-runtime");
      if (cancelled) return;
      const engine = await startHero({
        stage: stageNode,
        input: sectionNode,
        freeze: posterMode ? "alert" : undefined,
        onReady: () => {
          if (posterMode) stageNode.dataset.posterReady = "true";
        },
      });
      // React's strict mode mounts twice in development: an engine built after its cleanup ran goes straight away.
      if (cancelled) engine?.dispose();
      else destroy = engine?.dispose;
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        // The scene is decoration: if it fails, the poster stays and the page goes on without it.
        start().catch((error) => {
          if (process.env.NODE_ENV !== "production") console.error("sensing hero:", error);
        });
      },
      { rootMargin: "200px 0px" },
    );
    near.observe(stageNode);

    return () => {
      cancelled = true;
      near.disconnect();
      destroy?.();
    };
  }, []);

  return (
    <section ref={section} className="hero band-night hero--mast sensing-hero">
      <div ref={stage} className="sensing-hero__stage" aria-hidden="true">
        <Image src={POSTER} alt="" fill preload sizes="100vw" quality={50} className="sensing-hero__poster" />
      </div>
      <div className="sensing-hero__scrim" aria-hidden="true" />
      <div className="container sensing-hero__content">{children}</div>
      <p className="sensing-hero__caption">Illustrative scene. Not a deployed system.</p>
    </section>
  );
}
