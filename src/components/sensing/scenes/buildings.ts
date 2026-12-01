import { BoxGeometry, Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Smart buildings: a floor cut away to show its rooms and the plant room with an extract fan. A node in the plant
   room listens; the fan's bearing begins to fail, its sound turns rough, and facilities are told. */

export const buildingsScene: SceneDef = {
  id: "buildings",
  camera: { ...CAMERA, pitch: 0.62, distance: 12, target: [0, 0.8, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 24, depth: 16, segments: kit.tier === "high" ? 140 : 90, relief: 0.05, clear: [0, 0, 4] });
    root.add(ground.object);

    // The floor slab and the rooms in outline: three offices, a corridor and the plant room.
    root.add(kit.blocks([{ at: [0, 0.05, 0], size: [9, 0.1, 5.4] }], palette.deep, { opacity: 0.3, edges: 0.6 }));
    for (const [x, z, w, d] of [
      [-3, -1.5, 3, 2.4],
      [0, -1.5, 3, 2.4],
      [-3, 1.5, 3, 2.4],
      [0, 1.5, 3, 2.4],
    ]) {
      const room = kit.wire(new BoxGeometry(w - 0.1, 1.6, d - 0.1), palette.green, 0.35);
      room.position.set(x, 0.9, z);
      root.add(room);
    }
    const plant = kit.wire(new BoxGeometry(2.8, 1.6, 5.2), palette.teal, 0.6);
    plant.position.set(3.1, 0.9, 0);
    root.add(plant);

    // The extract fan: a housing and a rotor that spins, then wobbles as its bearing fails.
    const housing = kit.wire(new BoxGeometry(1.2, 1.2, 0.5), palette.teal, 0.7);
    housing.position.set(3.1, 1, -1.2);
    root.add(housing);
    const rotorPts: number[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      rotorPts.push(0, 0, 0, Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0);
    }
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const b = ((i + 1) / 32) * Math.PI * 2;
      rotorPts.push(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, Math.cos(b) * 0.5, Math.sin(b) * 0.5, 0);
    }
    const rotor = kit.signalLine(rotorPts, { quiet: palette.teal, event: 1, alert: 0.4 });
    rotor.object.position.set(3.1, 1, -0.94);
    root.add(rotor.object);

    const { node, mast } = placeNode(kit, root, new Vector3(3.1, 0.13, 1), 0.3, 0.3);
    const fan = new Vector3(3.1, 1, -1);
    const marks = story(kit, root, { mast, spot: fan, lift: 0.6, beam: 5, marker: 0 });
    const sound = readout(kit, root, new Vector3(0, 3, 0), 3.4);
    let angle = 0;

    return {
      root,
      anchors: anchors(mast, fan),
      update(beat) {
        angle += beat.dt * 8;
        rotor.object.rotation.z = angle;
        rotor.object.position.x = 3.1 + 0.05 * beat.event * Math.sin(beat.time * 23);
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        sound.set(0.1 + 0.45 * beat.event, 0.85 * beat.event);
        marks.update(beat);
      },
    };
  },
};
