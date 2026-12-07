import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, story } from "./common";

/* Perimeter: the fence round an industrial yard or terminal, with nodes on its posts. Something disturbs one stretch
   and an uncrewed aircraft hovers beyond it; passive RF direction-finding places it and the yard is told where. Abstract
   on purpose: no people, nothing that identifies anyone. */

export const perimeterScene: SceneDef = {
  id: "perimeter",
  camera: { ...CAMERA, yaw: -0.4, target: [0, 0.8, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 26, depth: 18, segments: kit.tier === "high" ? 160 : 100, relief: 0.06, clear: [0, 0, 1.5] });
    root.add(ground.object);

    // Apron markings: a dashed centre line and an edge line on the near side of the fence.
    const marks: number[] = [];
    for (let x = -11; x < 11; x += 1.2) marks.push(x, 0.02, 3, x + 0.6, 0.02, 3);
    marks.push(-11, 0.02, 4.6, 11, 0.02, 4.6);
    root.add(kit.segs(marks, palette.teal, 0.35));

    // The fence: posts every two metres and four wires between them.
    const posts: { at: [number, number, number]; size: [number, number, number] }[] = [];
    const wires: number[] = [];
    for (let x = -10; x <= 10; x += 2) posts.push({ at: [x, 0.9, 0], size: [0.08, 1.8, 0.08] });
    for (const y of [0.4, 0.8, 1.2, 1.6]) wires.push(-10, y, 0, 10, y, 0);
    root.add(kit.blocks(posts, palette.green, { opacity: 0.4, edges: 0.8 }));
    root.add(kit.segs(wires, palette.green, 0.45));

    // The disturbed stretch: its wires shake (traces) during the event.
    const shake = [0.6, 1, 1.4].map((y) => {
      const t = kit.trace({ length: 2, height: 0.25, samples: 60, quiet: palette.green, opacity: 0.8 });
      t.object.position.set(3, y, 0.02);
      root.add(t.object);
      return t;
    });

    // An unknown radio source beyond the fence: a small cross with rotors, sending rings.
    const source = new Group();
    const s: number[] = [-0.35, 0, -0.35, 0.35, 0, 0.35, -0.35, 0, 0.35, 0.35, 0, -0.35];
    for (const [cx, cz] of [
      [-0.35, -0.35],
      [0.35, 0.35],
      [-0.35, 0.35],
      [0.35, -0.35],
    ]) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const b = ((i + 1) / 16) * Math.PI * 2;
        s.push(cx + Math.cos(a) * 0.16, 0, cz + Math.sin(a) * 0.16, cx + Math.cos(b) * 0.16, 0, cz + Math.sin(b) * 0.16);
      }
    }
    const craft = kit.signalLine(s, { quiet: palette.amber, gate: "event", alert: 0.5 });
    source.add(craft.object);
    const radio = kit.pulse({ count: 3, radius: 2.4, period: 1.4, signal: { quiet: palette.amber, gate: "event", alert: 0.5 } });
    source.add(radio.object);
    source.position.set(4.5, 2.4, -3.5);
    root.add(source);

    const { node, mast } = placeNode(kit, root, new Vector3(-2, 1.82, 0), 0.26, 0.2);
    const spot = new Vector3(3, 1, 0);
    const marksStory = story(kit, root, { mast, spot, lift: 0.8, beam: 5, marker: 0 });

    return {
      root,
      anchors: anchors(mast, spot),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        for (const t of shake) t.set(0.05 + 0.6 * beat.event, 0.8 * beat.event);
        source.position.y = 2.4 + Math.sin(beat.time * 1.3) * 0.12;
        radio.update(beat.time, 1);
        marksStory.update(beat);
      },
    };
  },
};
