"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { PlateKind } from "./chip-plates/engine";

/* Each plate has an anchor, so it can be linked to on its own: /#die-tile, /#package, /#wafer. */
const ANCHORS: Record<PlateKind, string> = { tile: "die-tile", package: "package", wafer: "wafer" };

/* A chip plate: a small figure in the landing story, drawn in type on a canvas (./chip-plates/engine.ts). The
   canvas is decoration, so it is hidden from assistive technology and a sentence says what it shows. The engine
   and pretext load only when the plate nears the viewport. */

export function ChipPlate({
  kind,
  caption,
  description,
}: {
  kind: PlateKind;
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
      <div ref={stage} className="plate__stage">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <p className="sr-only">{description}</p>
      <figcaption className="plate__caption">{caption}</figcaption>
    </figure>
  );
}
