"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Engine } from "./gl/engine";
import type { Phase } from "./gl/types";
import { posterFor, SECTORS, USE_CASES, type UseCaseSlug } from "./use-cases";

/* The Industries section. Server-rendered first: every sector and industry is in the HTML with its words (and, for
   readers without script, its still). With script it becomes a viewer: pick an industry on the left, and its
   scene plays on the right (quiet → event → alert → settle), with a status, labels that follow the scene, and
   buttons to pause, turn and reset the view; dragging turns it too. The canvas is decoration, hidden from
   assistive technology; the words beside it say what it shows.

   #industry-<slug> and #sector-<slug> pick an industry. ?poster=<slug> freezes that scene at its alert for
   scripts/sensing_posters.mjs. */

type Runtime = typeof import("./viewer-runtime");

const STATUS: Record<Phase, string> = { quiet: "Listening", event: "Event", alert: "Alert sent", settle: "Listening" };
const FALLBACK_POSTER = "/images/sensing/hero.webp";
const BY_SLUG = new Map(USE_CASES.map((c) => [c.slug, c]));

function slugFromHash(hash: string): UseCaseSlug | null {
  const industry = hash.match(/^#industry-(.+)$/)?.[1];
  if (industry && BY_SLUG.has(industry as UseCaseSlug)) return industry as UseCaseSlug;
  const sector = hash.match(/^#sector-(.+)$/)?.[1];
  if (sector) {
    const inSector = USE_CASES.filter((c) => c.sector === sector);
    return (inSector.find((c) => c.scene) ?? inSector[0])?.slug ?? null;
  }
  return null;
}

export function UseCaseViewer() {
  const [slug, setSlug] = useState<UseCaseSlug>("water");
  const [phase, setPhase] = useState<Phase>("quiet");
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const pausedRef = useRef(false);
  const runtime = useRef<Runtime | null>(null);
  const current = BY_SLUG.get(slug) ?? USE_CASES[0];

  // Enhance, read the hash, and start the engine when the section nears the viewport.
  useEffect(() => {
    const rootNode = root.current;
    const stageNode = stage.current;
    const labelsNode = labels.current;
    if (!rootNode || !stageNode || !labelsNode) return;
    rootNode.dataset.enhanced = "true";

    const params = new URLSearchParams(window.location.search);
    const posterSlug = params.get("poster") as UseCaseSlug | null;
    const poster = posterSlug && BY_SLUG.get(posterSlug)?.scene ? posterSlug : null;
    if (poster) rootNode.dataset.capture = "true";

    const onHash = () => {
      const picked = slugFromHash(window.location.hash);
      if (picked) setSlug(picked);
    };
    window.addEventListener("hashchange", onHash);

    let cancelled = false;
    const first = poster ?? slugFromHash(window.location.hash) ?? "water";
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      if (first !== "water") setSlug(first);
      if (!poster && !motion) return;
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      if (!gl) return;
      const mod = await import("./viewer-runtime");
      if (cancelled) return;
      runtime.current = mod;
      const startSlug = BY_SLUG.get(first)?.scene ? first : "water";
      const made = await mod.startViewer({
        slug: startSlug,
        stage: stageNode,
        labels: labelsNode,
        freeze: poster ? "alert" : undefined,
        onPhase: setPhase,
        onReady: () => {
          rootNode.dataset.live = "true";
          if (poster) stageNode.dataset.posterReady = "true";
        },
        onHidden: () => delete rootNode.dataset.live,
      });
      if (cancelled) {
        made?.dispose();
        return;
      }
      engine.current = made;
      if (made && !BY_SLUG.get(first)?.scene) {
        made.setPaused(true);
        rootNode.dataset.still = "true";
      }
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        start().catch((error) => {
          if (process.env.NODE_ENV !== "production") console.error("industries viewer:", error);
        });
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(stageNode);

    return () => {
      cancelled = true;
      near.disconnect();
      window.removeEventListener("hashchange", onHash);
      engine.current?.dispose();
      engine.current = null;
      delete rootNode.dataset.live;
    };
  }, []);

  // Switch scenes with the selection; an industry without a scene yet shows its still.
  useEffect(() => {
    const made = engine.current;
    const rootNode = root.current;
    if (!made || !rootNode || !runtime.current) return;
    const def = runtime.current.sceneFor(slug);
    if (def) {
      made.setScene(def);
      made.setPaused(pausedRef.current);
      delete rootNode.dataset.still;
    } else {
      made.setPaused(true);
      rootNode.dataset.still = "true";
    }
  }, [slug]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!root.current?.dataset.still) engine.current?.setPaused(paused);
  }, [paused]);

  const senses = current.senses.join(" · ");

  return (
    <div ref={root} className="iv">
      <div className="iv__list">
        {SECTORS.map((sector) => (
          <div key={sector.slug} className="iv__sector">
            <h3 id={`sector-${sector.slug}`} className="iv__sector-name">
              {sector.name}
            </h3>
            <ul>
              {USE_CASES.filter((c) => c.sector === sector.slug).map((c) => (
                <li key={c.slug} id={`industry-${c.slug}`} className="iv__item">
                  <button type="button" className="iv__pick" aria-pressed={c.slug === slug} onClick={() => setSlug(c.slug)}>
                    {c.name}
                  </button>
                  <div className="iv__fallback">
                    <p>{c.text}</p>
                    {c.scene ? (
                      <Image src={posterFor(c.slug)} alt="" width={1200} height={750} loading="lazy" quality={50} sizes="(min-width: 60rem) 30vw, 100vw" />
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="iv__view">
        <div ref={stage} className="iv__stage">
          <Image
            key={slug}
            src={current.scene ? posterFor(current.slug) : FALLBACK_POSTER}
            alt=""
            fill
            quality={50}
            sizes="(min-width: 60rem) 60vw, 100vw"
            className="iv__poster"
          />
          <div ref={labels} className="iv__labels" aria-hidden="true">
            <span data-anchor="node" className="iv__label">
              Node · {senses.toLowerCase()}
            </span>
            <span data-anchor="alert" className="iv__label iv__label--alert">
              {current.alert}
            </span>
          </div>
        </div>
        <div className="iv__bar">
          <ul className="iv__senses" aria-label="What the node senses">
            {current.senses.map((sense) => (
              <li key={sense}>{sense}</li>
            ))}
          </ul>
          <p className="iv__status" data-phase={phase}>
            <span aria-hidden="true" className="iv__dot" />
            {STATUS[phase]}
          </p>
          <div className="iv__controls">
            <button type="button" className="iv__control" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? "Play" : "Pause"}
            </button>
            <button type="button" className="iv__control" onClick={() => engine.current?.rotate(0.4)}>
              Rotate left
            </button>
            <button type="button" className="iv__control" onClick={() => engine.current?.rotate(-0.4)}>
              Rotate right
            </button>
            <button type="button" className="iv__control" onClick={() => engine.current?.resetView()}>
              Reset view
            </button>
          </div>
        </div>
        <h3 className="iv__name">{current.name}</h3>
        <p className="iv__text">{current.text}</p>
        <p className="iv__caption">Illustrative scene. Not a deployed system.</p>
      </div>
    </div>
  );
}
