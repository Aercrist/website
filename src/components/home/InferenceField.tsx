"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/* The home page's inference field: one decode step through an Aercrist core, drawn in type. Static at rest; hover
   (or a tap) runs a token through it. The canvas is decoration, so it is hidden from assistive technology and the
   figure carries a sentence that says what it shows. The engine and pretext load in their own chunk, only when the
   field nears the viewport, so the index paints exactly as fast as before. */

const STUDY = "/model-on-chip/studies/inkling-2-small-inner-loop-silicon";

export function InferenceField() {
  const figure = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const figureNode = figure.current;
    const stageNode = stage.current;
    const canvasNode = canvas.current;
    if (!figureNode || !stageNode || !canvasNode || typeof IntersectionObserver === "undefined") return;

    let cancelled = false;
    let destroy: (() => void) | undefined;

    const start = async () => {
      const { createField } = await import("./inference-field/engine");
      if (cancelled) return;
      const dispose = await createField({
        stage: stageNode,
        canvas: canvasNode,
        onReady: () => figureNode.classList.add("is-ready"),
      });
      // React's strict mode mounts twice in development: a field built after its cleanup ran goes straight away.
      if (cancelled) dispose();
      else destroy = dispose;
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        // The field is decoration: if it fails, the page simply goes without it.
        start().catch((error) => {
          if (process.env.NODE_ENV !== "production") console.error("inference field:", error);
        });
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(stageNode);

    return () => {
      cancelled = true;
      near.disconnect();
      destroy?.();
    };
  }, []);

  return (
    <figure ref={figure} className="home-field">
      <div ref={stage} className="home-field__stage">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <p className="sr-only">
        Illustration of one decoding step in an Aercrist core: the prompt&apos;s tokens sit in the KV cache along the
        top; each layer&apos;s expert weights stay in place in memory beside the multipliers; the token&apos;s state
        moves from layer to layer, to two experts in each and to a shared attention tile; the next token is chosen on
        the right and joins the prompt.
      </p>
      <figcaption className="home-field__caption">
        <span>
          fig. a token&apos;s path through a core · illustrative · <Link href={STUDY}>Inkling 2 Small note</Link>
        </span>
        <span className="home-field__hint home-field__hint--hover" aria-hidden="true">
          hover to run
        </span>
        <span className="home-field__hint home-field__hint--tap" aria-hidden="true">
          tap to run
        </span>
      </figcaption>
    </figure>
  );
}
