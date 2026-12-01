import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Medical: a bed and its bedside unit, with a node on the bed frame. It follows the steady rhythm of breathing; the
   rhythm changes, and a nurse is called. Abstract on purpose: no person is drawn, and the trace is a rhythm, not
   a medical reading. The node sends an alert, not a diagnosis. */

export const medicalScene: SceneDef = {
  id: "medical",
  camera: { ...CAMERA, yaw: -0.7, pitch: 0.5, distance: 8.5, target: [0, 0.8, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 20, depth: 14, segments: kit.tier === "high" ? 130 : 90, relief: 0.04, clear: [0, 0, 3] });
    root.add(ground.object);

    // The bed: frame, legs, mattress, a raised head end; and the bedside unit.
    root.add(
      kit.blocks(
        [
          { at: [0, 0.55, 0], size: [3.6, 0.12, 1.6] },
          { at: [-1.7, 0.3, -0.7], size: [0.08, 0.5, 0.08] },
          { at: [-1.7, 0.3, 0.7], size: [0.08, 0.5, 0.08] },
          { at: [1.7, 0.3, -0.7], size: [0.08, 0.5, 0.08] },
          { at: [1.7, 0.3, 0.7], size: [0.08, 0.5, 0.08] },
          { at: [-1.82, 0.95, 0], size: [0.08, 0.9, 1.6] },
        ],
        palette.deep,
        { opacity: 0.35, edges: 0.7 },
      ),
    );
    const mattress = new Group();
    mattress.add(kit.blocks([{ at: [0, 0.74, 0], size: [3.4, 0.26, 1.5] }], palette.green, { opacity: 0.2, edges: 0.6 }));
    root.add(mattress);
    root.add(kit.blocks([{ at: [-1.2, 0.55, -1.5], size: [0.7, 1.1, 0.6] }], palette.teal, { opacity: 0.2, edges: 0.7 }));

    const { node, mast } = placeNode(kit, root, new Vector3(1.2, 0.63, 0.78), 0.22, 0.2);
    const spot = new Vector3(0, 1, 0);
    const marks = story(kit, root, { mast, spot, lift: 0.5, beam: 4, marker: 0 });
    const rhythm = readout(kit, root, new Vector3(0, 2.2, 0), 3);
    const glow = kit.glowPlane(2.6, { quiet: palette.amber, gate: "event", opacity: 0.4 });
    glow.object.position.set(0, 0.9, 0);
    root.add(glow.object);

    return {
      root,
      anchors: anchors(mast, spot),
      update(beat) {
        // The mattress rises and falls a little with the rhythm; it falters at the event.
        const breathe = Math.sin(beat.time * 1.6) * (1 - 0.7 * beat.event);
        mattress.position.y = 0.012 * breathe;
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        rhythm.set(0.16 + 0.3 * beat.event, 0.75 * beat.event);
        marks.update(beat);
      },
    };
  },
};
