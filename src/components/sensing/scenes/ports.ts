import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Ports: a stack of containers on the quay, nodes on their doors. One refrigerated box starts to warm and its door
   is opened; the node feels it and flags the container to the yard. */

export const portsScene: SceneDef = {
  id: "ports",
  camera: { ...CAMERA, target: [0, 1.2, 0], distance: 11 },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 24, depth: 16, segments: kit.tier === "high" ? 160 : 100, relief: 0.08, clear: [0, 0, 3] });
    root.add(ground.object);

    const W = 2.6;
    const H = 1.1;
    const D = 1.1;
    const boxes: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 0; z++) for (let y = 0; y < 3 - Math.abs(x); y++) {
      if (x === -1 && z === 0 && y === 1) continue; // the flagged box, drawn on its own
      boxes.push({ at: [x * (W + 0.15), H / 2 + y * (H + 0.05), z * (D + 0.15) + 0.6], size: [W, H, D] });
    }
    root.add(kit.blocks(boxes, palette.green, { opacity: 0.22, edges: 0.6 }));
    const flagged = new Vector3(-(W + 0.15), H / 2 + H + 0.05, 0.6);
    root.add(kit.blocks([{ at: [flagged.x, flagged.y, flagged.z], size: [W, H, D] }], palette.teal, { opacity: 0.25, edges: 0.85 }));

    // The flagged box's door, on the end facing the camera, hinged at its front edge; it swings open at the event.
    const doorPts = [0, -H / 2, 0, 0, H / 2, 0, 0, H / 2, 0, 0, H / 2, D, 0, H / 2, D, 0, -H / 2, D, 0, -H / 2, D, 0, -H / 2, 0];
    const door = kit.signalLine(doorPts, { quiet: palette.teal, event: 1, alert: 0.6 });
    const hinge = new Group();
    hinge.position.set(flagged.x - W / 2 - 0.01, flagged.y, flagged.z - D / 2);
    hinge.add(door.object);
    root.add(hinge);
    const warm = kit.glowPlane(1.6, { quiet: palette.amber, gate: "event", opacity: 0.7 });
    warm.object.rotation.set(0, Math.PI / 2, 0);
    warm.object.position.set(flagged.x - W / 2 - 0.05, flagged.y, flagged.z);
    root.add(warm.object);

    const { node, mast } = placeNode(kit, root, new Vector3(flagged.x - 0.4, flagged.y + H / 2 + 0.03, flagged.z), 0.28, 0.2);
    const marks = story(kit, root, { mast, spot: new Vector3(flagged.x - W / 2, flagged.y, flagged.z), lift: 0.4, beam: 5, marker: 0 });
    const feel = readout(kit, root, new Vector3(0.5, 3.9, 0.4), 3);

    return {
      root,
      anchors: anchors(mast, new Vector3(flagged.x - W / 2, flagged.y + 0.3, flagged.z)),
      update(beat) {
        hinge.rotation.y = 1.2 * beat.event;
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        feel.set(0.1 + 0.45 * beat.event, 0.6 * beat.event);
        marks.update(beat);
      },
    };
  },
};
