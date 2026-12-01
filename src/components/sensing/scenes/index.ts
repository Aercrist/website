import type { SceneDef } from "../gl/types";
import type { UseCaseSlug } from "../use-cases";
import { manufacturingScene } from "./manufacturing";
import { oilGasScene } from "./oil-gas";
import { railScene } from "./rail";
import { waterScene } from "./water";
import { wildfireScene } from "./wildfire";

/* Every industry scene, by use case. All ship in one chunk with the engine: they are small, and loading them one
   by one would only add races when the reader switches quickly. */

export const SCENES: Partial<Record<UseCaseSlug, SceneDef>> = {
  water: waterScene,
  "oil-gas": oilGasScene,
  rail: railScene,
  manufacturing: manufacturingScene,
  wildfire: wildfireScene,
};
