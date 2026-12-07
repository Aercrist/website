import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Substation: two transformers, a row of bushings and the conductors over them, with a node on its own post and
   a small solar panel, no cable. A partial discharge starts at one bushing: the node hears the crackle, sees the
   heat, and places it; the fault record goes to the grid operator before it becomes an outage. */

export const substationScene: SceneDef = {
  id: "substation",
  camera: { ...CAMERA, yaw: -0.5, pitch: 0.46, distance: 11, target: [0, 1.1, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 24, depth: 16, segments: kit.tier === "high" ? 150 : 96, relief: 0.05, clear: [0, 0, 3] });
    root.add(ground.object);

    // The yard: a gravel pad outline and two transformer tanks with their radiators.
    root.add(kit.segs([-5, 0.02, -2.4, 5, 0.02, -2.4, 5, 0.02, -2.4, 5, 0.02, 2.4, 5, 0.02, 2.4, -5, 0.02, 2.4, -5, 0.02, 2.4, -5, 0.02, -2.4], palette.teal, 0.35));
    root.add(
      kit.blocks(
        [
          { at: [-2.4, 0.7, -0.6], size: [1.8, 1.4, 1.3] },
          { at: [1.6, 0.7, -0.6], size: [1.8, 1.4, 1.3] },
        ],
        palette.green,
        { opacity: 0.32, edges: 0.8 },
      ),
    );
    const fins: number[] = [];
    for (const cx of [-2.4, 1.6]) for (let i = 0; i < 7; i++) {
      const x = cx - 0.75 + i * 0.25;
      fins.push(x, 0.2, 0.1, x, 1.2, 0.1, x, 1.2, 0.1, x, 1.2, 0.35, x, 1.2, 0.35, x, 0.2, 0.35);
    }
    root.add(kit.segs(fins, palette.teal, 0.45));

    // Bushings on the tank tops: insulator stacks of rings. The faulty one has its own lines.
    const bushing = (x: number, z: number) => {
      const p: number[] = [];
      for (let r = 0; r < 7; r++) {
        const y = 1.45 + r * 0.14;
        const rad = r % 2 ? 0.1 : 0.16;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const b = ((i + 1) / 16) * Math.PI * 2;
          p.push(x + Math.cos(a) * rad, y, z + Math.sin(a) * rad, x + Math.cos(b) * rad, y, z + Math.sin(b) * rad);
        }
      }
      p.push(x, 1.4, z, x, 2.5, z);
      return p;
    };
    const steady: number[] = [];
    const tops: Vector3[] = [];
    for (const cx of [-2.4, 1.6]) for (const dx of [-0.5, 0, 0.5]) {
      const x = cx + dx;
      tops.push(new Vector3(x, 2.5, -0.6));
      if (cx === 1.6 && dx === 0.5) continue;
      steady.push(...bushing(x, -0.6));
    }
    root.add(kit.segs(steady, palette.green, 0.6));
    root.add(kit.signalLine(bushing(2.1, -0.6), { quiet: palette.green, event: 1, alert: 0.4, opacity: 0.85 }).object);

    // Conductors: from each bushing top up to the gantry, sagging a little.
    const lines: number[] = [];
    for (const top of tops) {
      const end = new Vector3(top.x, 3.6, -2.2);
      for (let i = 0; i < 12; i++) {
        const s = i / 12;
        const e = (i + 1) / 12;
        const a = top.clone().lerp(end, s).add(new Vector3(0, -Math.sin(s * Math.PI) * 0.25, 0));
        const b = top.clone().lerp(end, e).add(new Vector3(0, -Math.sin(e * Math.PI) * 0.25, 0));
        lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    root.add(kit.segs(lines, palette.teal, 0.5));
    root.add(kit.blocks([{ at: [-0.4, 3.65, -2.2], size: [7.4, 0.08, 0.08] }, { at: [-4.1, 1.8, -2.2], size: [0.1, 3.6, 0.1] }, { at: [3.3, 1.8, -2.2], size: [0.1, 3.6, 0.1] }], palette.teal, { opacity: 0.25, edges: 0.6 }));

    // The discharge: heat, a corona of particles and the acoustic rings it sends out.
    const fault = new Vector3(2.1, 2.1, -0.6);
    const heat = kit.glowPlane(1.3, { quiet: palette.amber, gate: "event", opacity: 0.85 });
    heat.object.rotation.set(0, CAMERA.yaw, 0);
    heat.object.position.copy(fault);
    root.add(heat.object);
    const corona = kit.plume({ quiet: palette.amber, gate: "event", alert: 0.3, count: 140, height: 0.7, spread: 0.5, speed: 0.9, size: 2 });
    corona.object.position.copy(fault);
    root.add(corona.object);
    const crackle = kit.pulse({ count: 3, radius: 2.4, period: 0.9, signal: { quiet: palette.amber, gate: "event", alert: 0.4 } });
    crackle.object.position.set(fault.x, 0.05, fault.z);
    root.add(crackle.object);

    // The node on its own post at the yard's edge, with a small solar panel.
    root.add(kit.segs([-3.6, 0, 1.6, -3.6, 1.2, 1.6], palette.teal, 0.8));
    root.add(kit.blocks([{ at: [-3.6, 1.55, 1.95], size: [0.7, 0.04, 0.45] }], palette.teal, { opacity: 0.3, edges: 0.7 }));
    const { node, mast } = placeNode(kit, root, new Vector3(-3.6, 1.22, 1.6), 0.26, 0.5);
    const marks = story(kit, root, { mast, spot: fault, lift: 0.8, beam: 4.5, marker: 0 });
    const sound = readout(kit, root, new Vector3(-1.2, 3.8, 1.4), 2.8);

    return {
      root,
      anchors: anchors(mast, fault),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        crackle.update(beat.time, beat.event);
        sound.set(0.06 + 0.55 * beat.event, 0.9 * beat.event);
        marks.update(beat);
      },
    };
  },
};
