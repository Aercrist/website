import type { SceneDef } from "../gl/types";
import type { UseCaseSlug } from "../use-cases";
import { autonomyScene } from "./autonomy";
import { constructionScene } from "./construction";
import { manufacturingScene } from "./manufacturing";
import { miningScene } from "./mining";
import { oilGasScene } from "./oil-gas";
import { perimeterScene } from "./perimeter";
import { portsScene } from "./ports";
import { railScene } from "./rail";
import { substationScene } from "./substation";
import { waterScene } from "./water";
import { wildfireScene } from "./wildfire";

/* Every vertical's scene, by use case. All ship in one chunk with the engine: they are small, and loading them one
   by one would only add races when the reader switches quickly. */

export const SCENES: Record<UseCaseSlug, SceneDef> = {
  water: waterScene,
  "oil-gas": oilGasScene,
  substation: substationScene,
  mining: miningScene,
  manufacturing: manufacturingScene,
  construction: constructionScene,
  autonomy: autonomyScene,
  rail: railScene,
  ports: portsScene,
  perimeter: perimeterScene,
  wildfire: wildfireScene,
};
