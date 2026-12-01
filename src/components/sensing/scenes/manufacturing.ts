import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Manufacturing: a motor driving a gearbox and a rotor on a base plate, with a node on the gearbox. It knows how
   the machine feels when healthy; a bearing starts to wear, the vibration grows rough, and the machine is
   stopped for service. */

export const manufacturingScene: SceneDef = {
  id: "manufacturing",
  camera: { ...CAMERA, distance: 8.5, target: [0.2, 0.9, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 20, depth: 14, segments: kit.tier === "high" ? 140 : 90, relief: 0.06, clear: [0, 0, 2.6] });
    root.add(ground.object);

    root.add(kit.blocks([{ at: [0, 0.1, 0], size: [5.6, 0.2, 2.2] }], palette.deep, { opacity: 0.4, edges: 0.7 }));
    const axis = 1;
    root.add(kit.tube(new Vector3(-2.4, axis, 0), new Vector3(-0.5, axis, 0), 0.62, palette.green, { rings: 6 }));
    root.add(kit.blocks([{ at: [0.4, axis, 0], size: [1.4, 1.5, 1.4] }], palette.green, { opacity: 0.35, edges: 0.85 }));
    root.add(kit.tube(new Vector3(1.1, axis, 0), new Vector3(2.4, axis, 0), 0.09, palette.teal, { rings: 2 }));

    // The rotor: a disc with spokes on the shaft's end; it spins until the machine is stopped.
    const rotorPts: number[] = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const b = ((i + 1) / 40) * Math.PI * 2;
      rotorPts.push(0, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0, Math.cos(b) * 0.7, Math.sin(b) * 0.7);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      rotorPts.push(0, 0, 0, 0, Math.cos(a) * 0.7, Math.sin(a) * 0.7);
    }
    const rotor = kit.segs(rotorPts, palette.teal, 0.85);
    rotor.position.set(2.4, axis, 0);
    root.add(rotor);

    const { node, mast } = placeNode(kit, root, new Vector3(0.3, axis + 0.78, 0), 0.32, 0.3);
    const bearing = new Vector3(1.12, axis, 0);
    const heat = kit.glowPlane(1.2, { quiet: palette.amber, gate: "event", opacity: 0.8 });
    heat.object.rotation.set(0, CAMERA.yaw, 0);
    heat.object.position.copy(bearing);
    root.add(heat.object);
    const marks = story(kit, root, { mast, spot: bearing, lift: 0.5, beam: 5, marker: 0 });
    const vibration = readout(kit, root, new Vector3(0.2, 3, 0.4), 3.4);
    let angle = 0;

    return {
      root,
      anchors: anchors(mast, bearing),
      update(beat) {
        // Running at speed, then winding down once the alert stops it.
        const speed = beat.phase === "alert" ? 1 - beat.alert : beat.phase === "settle" ? beat.p : 1;
        angle += beat.dt * 9 * speed;
        rotor.rotation.x = angle;
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        vibration.set((0.14 + 0.5 * beat.event) * (0.3 + 0.7 * speed), 0.8 * beat.event * speed);
        marks.update(beat);
      },
    };
  },
};
