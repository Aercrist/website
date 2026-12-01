import { BoxGeometry, Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Construction: a tower crane over an excavation with its exclusion zone marked out. A node on the mast feels the
   crane; under load the mast begins to lean, the strain grows, and the site is told. */

export const constructionScene: SceneDef = {
  id: "construction",
  camera: { ...CAMERA, pitch: 0.36, distance: 18, target: [1, 3.8, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 28, depth: 20, segments: kit.tier === "high" ? 170 : 100, relief: 0.1, clear: [2.5, 0, 3] });
    root.add(ground.object);

    // The excavation and its exclusion zone.
    const pit = kit.wire(new BoxGeometry(5, 1.6, 3.4), palette.teal, 0.45);
    pit.position.set(3, -0.8, 0);
    root.add(pit);
    const zone: number[] = [];
    const zx = [0, 6];
    const zz = [-2.4, 2.4];
    for (let x = zx[0]; x < zx[1]; x += 0.5) zone.push(x, 0.03, zz[0], x + 0.25, 0.03, zz[0], x, 0.03, zz[1], x + 0.25, 0.03, zz[1]);
    for (let z = zz[0]; z < zz[1]; z += 0.5) zone.push(zx[0], 0.03, z, zx[0], 0.03, z + 0.25, zx[1], 0.03, z, zx[1], 0.03, z + 0.25);
    root.add(kit.segs(zone, palette.teal, 0.5));

    // The crane: a lattice mast, a jib and counter-jib, a hook line; it leans from its base at the event.
    const crane = new Group();
    crane.position.set(-3, 0, 0);
    const lattice: number[] = [];
    const h = 7;
    const w = 0.5;
    for (const [x, z] of [
      [-w, -w],
      [w, -w],
      [w, w],
      [-w, w],
    ])
      lattice.push(x / 2, 0, z / 2, x / 2, h, z / 2);
    for (let y = 0; y < h; y += 0.7) lattice.push(-w / 2, y, -w / 2, w / 2, y + 0.7, -w / 2, w / 2, y, w / 2, -w / 2, y + 0.7, w / 2);
    lattice.push(-2.5, h, 0, 8.5, h, 0, -2.5, h + 0.5, 0, 8.5, h, 0, -2.5, h + 0.5, 0, 0, h + 1.2, 0, 0, h + 1.2, 0, 8.5, h, 0);
    lattice.push(6, h, 0, 6, 2.2, 0);
    const frame = kit.signalLine(lattice, { quiet: palette.green, event: 0.8, alert: 0.4, opacity: 0.75 });
    crane.add(frame.object);
    crane.add(kit.blocks([{ at: [-2.1, h - 0.3, 0], size: [0.8, 0.6, 0.6] }, { at: [6, 2, 0], size: [0.6, 0.4, 0.6] }], palette.teal, { opacity: 0.3, edges: 0.8 }));
    root.add(crane);

    const { node, mast } = placeNode(kit, root, new Vector3(-3, 2.5, 0.27), 0.24, 0.1);
    crane.attach(node.group);
    const spot = new Vector3(-3, 0.3, 0);
    const marks = story(kit, root, { mast, spot, lift: 0.6, beam: 6, marker: 1.4 });
    const strain = readout(kit, root, new Vector3(1, 5, 1.5), 3.4);

    return {
      root,
      anchors: anchors(mast, spot.clone().add(new Vector3(0, 0.6, 0))),
      update(beat) {
        crane.rotation.z = -0.05 * beat.event * (1 - 0.5 * beat.alert);
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        strain.set(0.1 + 0.5 * beat.event, 0.5 * beat.event);
        marks.update(beat);
      },
    };
  },
};
