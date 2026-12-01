import type { SceneDef } from "../gl/types";
import type { UseCaseSlug } from "../use-cases";
import { agricultureScene } from "./agriculture";
import { airportScene } from "./airport";
import { buildingsScene } from "./buildings";
import { constructionScene } from "./construction";
import { inStoreScene } from "./in-store";
import { manufacturingScene } from "./manufacturing";
import { medicalScene } from "./medical";
import { miningScene } from "./mining";
import { oilGasScene } from "./oil-gas";
import { portsScene } from "./ports";
import { railScene } from "./rail";
import { waterScene } from "./water";
import { wildfireScene } from "./wildfire";

/* Every industry scene, by use case. All ship in one chunk with the engine: they are small, and loading them one
   by one would only add races when the reader switches quickly. */

export const SCENES: Record<UseCaseSlug, SceneDef> = {
  water: waterScene,
  "oil-gas": oilGasScene,
  rail: railScene,
  ports: portsScene,
  airport: airportScene,
  manufacturing: manufacturingScene,
  mining: miningScene,
  construction: constructionScene,
  agriculture: agricultureScene,
  wildfire: wildfireScene,
  buildings: buildingsScene,
  "in-store": inStoreScene,
  medical: medicalScene,
};
