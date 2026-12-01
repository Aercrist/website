import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Railway: track on its sleepers, a node on the near rail. A train runs through on every loop and the node feels
   it pass; as it crosses one spot the feel is wrong, the spot is marked and flagged for inspection. */

const LOOP = DURATIONS.quiet + DURATIONS.event + DURATIONS.alert + DURATIONS.settle;
const FROM = -17;
const TO = 19;
// Where the train's lead car is when the event starts: the fault.
const FAULT = FROM + ((TO - FROM) * DURATIONS.quiet) / LOOP + 1.6;

export const railScene: SceneDef = {
  id: "rail",
  camera: { ...CAMERA, yaw: -0.5, target: [-2.6, 0.4, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 26, depth: 16, segments: kit.tier === "high" ? 160 : 100, relief: 0.12, clear: [0, 0, 1.6] });
    root.add(ground.object);

    const sleepers: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (let x = -11; x <= 11; x += 0.75) sleepers.push({ at: [x, 0.06, 0], size: [0.24, 0.12, 2.3] });
    root.add(kit.blocks(sleepers, palette.deep, { opacity: 0.3, edges: 0.45 }));
    root.add(
      kit.blocks(
        [
          { at: [0, 0.2, 0.72], size: [22, 0.16, 0.09] },
          { at: [0, 0.2, -0.72], size: [22, 0.16, 0.09] },
        ],
        palette.green,
        { opacity: 0.6, edges: 0.9 },
      ),
    );

    // The train: three cars in outline, moving along the track as a function of time.
    const train = new Group();
    const cars: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (let i = 0; i < 3; i++) cars.push({ at: [-i * 3.5, 1.05, 0], size: [3.2, 1.5, 1.8] });
    train.add(kit.blocks(cars, palette.teal, { opacity: 0.18, edges: 0.7 }));
    root.add(train);

    const nodeX = -4.5;
    const { node, mast } = placeNode(kit, root, new Vector3(nodeX, 0.29, 0.86), 0.3, 0.2);
    const fault = new Vector3(FAULT, 0.3, 0.72);
    const marks = story(kit, root, { mast, spot: fault, lift: 0.35, beam: 5, marker: 0.8 });
    const feel = readout(kit, root, new Vector3(nodeX, 2.8, 1.2), 3);

    return {
      root,
      anchors: anchors(mast, fault),
      update(beat) {
        const local = beat.time - beat.starts.quiet;
        const x = FROM + ((TO - FROM) * local) / LOOP;
        train.position.x = x;
        const near = Math.exp(-Math.abs(x - 3.5 - nodeX) / 4);
        node.update(beat.time, 0.2 + 0.4 * near + 0.6 * beat.event);
        feel.set(0.08 + 0.5 * near + 0.3 * beat.event, 0.75 * beat.event);
        marks.update(beat);
        ground.ripple(0, fault.x, fault.z, beat.starts.event, 0.7, "amber");
      },
    };
  },
};
