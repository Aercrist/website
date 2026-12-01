import { createEngine, type EngineOptions } from "./gl/engine";
import type { SceneDef } from "./gl/types";
import { SCENES } from "./scenes";
import type { UseCaseSlug } from "./use-cases";

/* The industries viewer's lazy chunk: the engine, three and every industry scene. */

export function sceneFor(slug: UseCaseSlug): SceneDef | undefined {
  return SCENES[slug];
}

export function startViewer(options: Omit<EngineOptions, "scene" | "frame"> & { slug: UseCaseSlug }) {
  const scene = SCENES[options.slug];
  if (!scene) return Promise.resolve(null);
  return createEngine({ ...options, scene, orbit: true });
}
