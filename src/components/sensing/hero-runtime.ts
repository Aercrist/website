import { createEngine, type EngineOptions } from "./gl/engine";
import { heroScene } from "./scenes/hero";

/* The hero's lazy chunk: the engine, three and the hero scene, loaded together by SensingHero's effect. */

export function startHero(options: Omit<EngineOptions, "scene" | "frame">) {
  return createEngine({
    ...options,
    scene: heroScene,
    // Wide screens: the node sits right of centre, clear of the headline. Tall ones: centred above the text.
    frame: (aspect) => (aspect < 0.9 ? { x: 0.52, y: 0.27 } : aspect < 1.3 ? { x: 0.62, y: 0.33 } : { x: 0.7, y: 0.4 }),
  });
}
