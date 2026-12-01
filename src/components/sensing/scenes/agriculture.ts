import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, story } from "./common";

/* Agriculture: a field in four blocks of crop rows, an irrigation main along one edge with a valve for each block,
   and a node on a post. One block starts to dry out; its valve opens and the water reaches only that block. */

export const agricultureScene: SceneDef = {
  id: "agriculture",
  camera: { ...CAMERA, pitch: 0.55, distance: 13, target: [0, 0.3, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 26, depth: 18, segments: kit.tier === "high" ? 160 : 100, relief: 0.15, flow: 0, clear: [0, 0, 1.2] });
    root.add(ground.object);

    // Crop rows: short stems along rows, four blocks of the field. The dry block has its own lines.
    const blockAt = (bx: number, bz: number) => ({ x0: bx * 4.4 - 4.4, z0: bz * 3.6 - 3.6 });
    const rows = (bx: number, bz: number) => {
      const { x0, z0 } = blockAt(bx, bz);
      const p: number[] = [];
      for (let r = 0; r < 6; r++) {
        const z = z0 + 0.3 + r * 0.55;
        for (let x = x0 + 0.2; x < x0 + 4; x += 0.28) p.push(x, 0, z, x, 0.32, z, x, 0.32, z, x + 0.08, 0.22, z);
      }
      return p;
    };
    const healthy: number[] = [];
    for (const [bx, bz] of [
      [0, 0],
      [0, 1],
      [1, 1],
    ])
      healthy.push(...rows(bx, bz));
    root.add(kit.segs(healthy, palette.green, 0.5));
    root.add(kit.signalLine(rows(1, 0), { quiet: palette.green, event: 1, alert: 0.3, opacity: 0.6 }).object);

    // The main along the near edge, with a riser and valve wheel for each block.
    root.add(kit.tube(new Vector3(-5, 0.15, 4), new Vector3(5, 0.15, 4), 0.12, palette.teal, { rings: 8 }));
    const wheel = (x: number) => {
      const p: number[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const b = ((i + 1) / 24) * Math.PI * 2;
        p.push(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, Math.cos(b) * 0.22, 0, Math.sin(b) * 0.22);
      }
      p.push(-0.22, 0, 0, 0.22, 0, 0, 0, 0, -0.22, 0, 0, 0.22);
      return { p, x };
    };
    for (const x of [-2.2]) root.add(kit.segs(wheel(x).p, palette.teal, 0.7).translateX(x).translateY(0.6).translateZ(4));
    const valve = kit.signalLine(wheel(2.2).p, { quiet: palette.teal, alert: 1 });
    valve.object.position.set(2.2, 0.6, 4);
    root.add(valve.object);
    root.add(kit.segs([-2.2, 0.15, 4, -2.2, 0.6, 4, 2.2, 0.15, 4, 2.2, 0.6, 4], palette.teal, 0.6));
    const spray = kit.plume({ quiet: palette.teal, gate: "alert", count: 200, height: 0.9, spread: 1.8, speed: 0.5, size: 2.4 });
    spray.object.position.set(2.2, 0.2, -1.8);
    root.add(spray.object);

    const { node, mast } = placeNode(kit, root, new Vector3(0, 1.3, 0), 0.26, 0.3);
    root.add(kit.segs([0, 0, 0, 0, 1.3, 0], palette.teal, 0.8));
    const dry = new Vector3(2.2, 0.2, -1.8);
    const marks = story(kit, root, { mast, spot: dry, lift: 0.8, beam: 5, marker: 2.6 });
    let turn = 0;

    return {
      root,
      anchors: anchors(mast, dry),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        turn += beat.dt * 3 * beat.alert;
        if (beat.phase === "quiet") turn = 0;
        valve.object.rotation.y = turn;
        marks.update(beat);
      },
    };
  },
};
