import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Oil and gas: a pipe rack on its supports, with flanges and a valve. A node on a crossbeam watches for heat and
   listens; gas escapes at a flange, the plume rises, the node places it and the valve turns closed. */

export const oilGasScene: SceneDef = {
  id: "oil-gas",
  camera: { ...CAMERA, target: [0.3, 1.2, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 24, depth: 16, segments: kit.tier === "high" ? 160 : 100, relief: 0.15, clear: [0, 0, 2] });
    root.add(ground.object);

    // Supports: pairs of posts with a crossbeam, every three metres.
    const supports: { at: [number, number, number]; size: [number, number, number] }[] = [];
    for (const x of [-6, -3, 0, 3, 6]) {
      supports.push({ at: [x, 0.8, -0.85], size: [0.14, 1.6, 0.14] });
      supports.push({ at: [x, 0.8, 0.85], size: [0.14, 1.6, 0.14] });
      supports.push({ at: [x, 1.62, 0], size: [0.16, 0.1, 1.9] });
    }
    root.add(kit.blocks(supports, palette.deep, { opacity: 0.4, edges: 0.6 }));
    const pipes: [number, number][] = [
      [-0.5, 0.15],
      [0, 0.21],
      [0.52, 0.13],
    ];
    for (const [z, r] of pipes) root.add(kit.tube(new Vector3(-7.5, 1.67 + r, z), new Vector3(7.5, 1.67 + r, z), r, palette.green, { rings: 10 }));

    // Flanges on the middle pipe, and the valve wheel downstream of the leak.
    const ring = (radius: number, n = 32) => {
      const p: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = ((i + 1) / n) * Math.PI * 2;
        p.push(0, Math.cos(a) * radius, Math.sin(a) * radius, 0, Math.cos(b) * radius, Math.sin(b) * radius);
      }
      return p;
    };
    const pipeY = 1.88;
    for (const x of [-4.5, 1.5, 3]) root.add(kit.segs(ring(0.32), palette.green, 0.9).translateX(x).translateY(pipeY));
    const wheelPts = ring(0.42, 40);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      wheelPts.push(0, 0, 0, 0, Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    }
    const wheel = kit.signalLine(wheelPts, { quiet: palette.green, alert: 1 });
    wheel.object.position.set(4.6, pipeY + 0.75, 0);
    root.add(wheel.object);
    root.add(kit.segs([4.6, pipeY + 0.21, 0, 4.6, pipeY + 0.75, 0], palette.green, 0.8));

    const { node, mast } = placeNode(kit, root, new Vector3(-0.3, 1.7, 0.86), 0.3, 0.4);
    const leak = new Vector3(3, pipeY, 0);
    const gas = kit.plume({ quiet: palette.amber, gate: "event", alert: 0.3, count: 260, height: 2.2, spread: 1.1, speed: 0.4, size: 3.2 });
    gas.object.position.copy(leak);
    root.add(gas.object);
    const heat = kit.glowPlane(1.8, { quiet: palette.amber, gate: "event", opacity: 0.7 });
    heat.object.rotation.set(0, CAMERA.yaw, 0);
    heat.object.position.copy(leak);
    root.add(heat.object);

    const marks = story(kit, root, { mast, spot: leak, lift: 0.9, beam: 5, marker: 0 });
    const sense = readout(kit, root, new Vector3(-0.3, 3.4, 0.6), 3);
    let turn = 0;

    return {
      root,
      anchors: anchors(mast, leak),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        marks.update(beat);
        sense.set(0.12 + 0.5 * beat.event, 0.6 * beat.event);
        // The valve turns while the alert is sent, then stays closed.
        turn += beat.dt * 2.4 * beat.alert;
        if (beat.phase === "quiet") turn = 0;
        wheel.object.rotation.x = turn;
        ground.ripple(0, leak.x, 0, beat.starts.event, 0.8, "amber");
      },
    };
  },
};
