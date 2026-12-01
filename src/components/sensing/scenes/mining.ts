import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Mining: a tunnel of steel ribs with roof bolts, a node on the wall. The rock starts to move over one stretch:
   the ribs there shift, dust falls, and the evacuation alert goes up to the surface. */

export const miningScene: SceneDef = {
  id: "mining",
  camera: { ...CAMERA, yaw: -0.85, pitch: 0.32, distance: 9, target: [0, 1.2, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 22, depth: 14, segments: kit.tier === "high" ? 140 : 90, relief: 0.1, clear: [0, 0, 1.6] });
    root.add(ground.object);

    const R = 1.7;
    const rib = (x: number) => {
      const p: number[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI;
        const b = ((i + 1) / 24) * Math.PI;
        p.push(x, Math.sin(a) * R, Math.cos(a) * R, x, Math.sin(b) * R, Math.cos(b) * R);
      }
      // A roof bolt into the rock at the crown.
      p.push(x, R, 0, x, R + 0.45, 0);
      return p;
    };
    const steady: number[] = [];
    for (let x = -8; x <= 8; x += 1.2) if (x < 1.5 || x > 4.2) steady.push(...rib(x));
    root.add(kit.segs(steady, palette.green, 0.55));
    // The stretch that moves: its own ribs, so they can shift and turn amber.
    const moving = new Group();
    const ribs: number[] = [];
    for (let x = 1.6; x <= 4.2; x += 1.2) ribs.push(...rib(x));
    moving.add(kit.signalLine(ribs, { quiet: palette.green, event: 1, alert: 0.4, opacity: 0.8 }).object);
    root.add(moving);
    root.add(kit.segs([-8, 0.02, -1.2, 8, 0.02, -1.2, -8, 0.02, 1.2, 8, 0.02, 1.2], palette.teal, 0.35));

    const dust = kit.plume({ quiet: palette.amber, gate: "event", alert: 0.3, count: 220, height: -1.5, spread: 1.2, speed: 0.4, size: 2.4 });
    dust.object.position.set(2.9, R + 0.1, 0);
    root.add(dust.object);

    const { node, mast } = placeNode(kit, root, new Vector3(-1.5, 0.05, -1.25), 0.26, 0.4);
    const spot = new Vector3(2.9, R - 0.2, 0);
    const marks = story(kit, root, { mast, spot, lift: 0.4, beam: 4.5, marker: 0 });
    const feel = readout(kit, root, new Vector3(-1.5, 2.6, -0.3), 2.6);

    return {
      root,
      anchors: anchors(mast, spot),
      update(beat) {
        moving.position.y = -0.12 * beat.event;
        moving.rotation.x = 0.03 * beat.event * Math.sin(beat.time * 18) * (1 - beat.alert);
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        feel.set(0.08 + 0.5 * beat.event, 0.8 * beat.event);
        marks.update(beat);
      },
    };
  },
};
