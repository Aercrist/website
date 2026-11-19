"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { PlateKind } from "./chip-plates/engine";

/* Each plate has an anchor, so it can be linked to on its own: /#state-space, /#hybrid, /#llm. */
const ANCHORS: Record<PlateKind, string> = { ssm: "state-space", hybrid: "hybrid", llm: "llm" };

/* A chip plate: a figure card in the landing story. The title, the explanation and the note are the page's own
   type; the diagram is a small simulation drawn on a canvas (./chip-plates/engine.ts), hidden from assistive
   technology, with a sentence that says what it shows. The engine and pretext load only when the plate nears the
   viewport. */

export function ChipPlate({
  kind,
  title,
  sub,
  caption,
  description,
}: {
  kind: PlateKind;
  title: string;
  sub: string;
  caption: ReactNode;
  description: string;
}) {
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
      const { createPlate } = await import("./chip-plates/engine");
      if (cancelled) return;
      const dispose = await createPlate({
        kind,
        stage: stageNode,
        canvas: canvasNode,
        onReady: () => figureNode.classList.add("is-ready"),
      });
      if (cancelled) dispose();
      else destroy = dispose;
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        start().catch((error) => {
          if (process.env.NODE_ENV !== "production") console.error("chip plate:", error);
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
  }, [kind]);

  return (
    <figure ref={figure} id={ANCHORS[kind]} className={`plate plate--${kind}`}>
      <div className="plate__frame">
        <p className="plate__title">{title}</p>
        <p className="plate__sub">{sub}</p>
        <div ref={stage} className="plate__stage">
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <p className="sr-only">{description}</p>
        <figcaption className="plate__caption">{caption}</figcaption>
      </div>
    </figure>
  );
}
