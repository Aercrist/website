import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* In-store security: an aisle of shelves, closed for the night, with a node on a shelf edge. Stock on one shelf is
   disturbed; the node notices that something happened (not who) and staff get a message. No people in the scene. */

export const inStoreScene: SceneDef = {
  id: "in-store",
  camera: { ...CAMERA, yaw: -0.75, pitch: 0.45, distance: 10, target: [0, 1, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 22, depth: 16, segments: kit.tier === "high" ? 140 : 90, relief: 0.04, clear: [0, 0, 3] });
    root.add(ground.object);

    // Two shelving runs either side of the aisle: uprights and four shelves each.
    const frame: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (const z of [-1.4, 1.4]) {
      for (let x = -4; x <= 4; x += 2) frame.push({ at: [x, 1, z], size: [0.06, 2, 0.6] });
      for (const y of [0.15, 0.7, 1.25, 1.8]) frame.push({ at: [0, y, z], size: [8, 0.04, 0.6] });
    }
    root.add(kit.blocks(frame, palette.deep, { opacity: 0.2, edges: 0.4 }));

    // Stock: rows of small boxes on every shelf, except the disturbed group, which moves on its own.
    const stock: { at: [number, number, number]; size: [number, number, number] }[] = [];
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const z of [-1.4, 1.4]) for (const y of [0.15, 0.7, 1.25, 1.8]) for (let x = -3.8; x < 3.8; x += 0.36) {
      if (z > 0 && y === 1.25 && x > 0.8 && x < 2.4) continue;
      const hgt = 0.2 + rnd() * 0.22;
      stock.push({ at: [x, y + 0.02 + hgt / 2, z], size: [0.28, hgt, 0.4] });
    }
    root.add(kit.blocks(stock, palette.green, { opacity: 0.1, edges: 0.22 }));
    const moved = new Group();
    const group: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (let x = 0.9; x < 2.4; x += 0.36) group.push({ at: [x, 1.27 + 0.15, 1.4], size: [0.28, 0.3, 0.4] });
    moved.add(kit.blocks(group, palette.teal, { opacity: 0.25, edges: 0.75 }));
    root.add(moved);
    const glow = kit.glowPlane(1.8, { quiet: palette.amber, gate: "event", opacity: 0.7 });
    glow.object.rotation.set(0, 0, 0);
    glow.object.position.set(1.6, 1.4, 1.05);
    root.add(glow.object);

    const { node, mast } = placeNode(kit, root, new Vector3(-1.2, 1.84, 1.2), 0.24, 0.2);
    const spot = new Vector3(1.6, 1.45, 1.4);
    const marks = story(kit, root, { mast, spot, lift: 0.6, beam: 4.5, marker: 0 });
    const sense = readout(kit, root, new Vector3(0, 3.2, 0), 3);

    return {
      root,
      anchors: anchors(mast, spot),
      update(beat) {
        moved.position.z = -0.25 * beat.event;
        moved.rotation.y = 0.12 * beat.event;
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        sense.set(0.08 + 0.45 * beat.event, 0.7 * beat.event);
        marks.update(beat);
      },
    };
  },
};
