import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, story } from "./common";

/* Perimeter: the fence round an industrial yard or terminal, with nodes on its posts. Something disturbs one stretch
   and an unknown transmitter switches on beyond it; passive RF direction-finding places it and the yard is told where. Abstract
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

    // An unknown radio source beyond the fence: a short mast with a small antenna head, sending rings.
    const source = new Group();
    const s: number[] = [0, 0, 0, 0, 1.6, 0, -0.18, 1.6, 0, 0.18, 1.6, 0, -0.18, 1.6, 0, 0, 1.95, 0, 0.18, 1.6, 0, 0, 1.95, 0];
    for (const y of [0.5, 1, 1.4]) s.push(-0.12, y, 0, 0.12, y, 0);
    const antenna = kit.signalLine(s, { quiet: palette.amber, gate: "event", alert: 0.5 });
    source.add(antenna.object);
    const radio = kit.pulse({ count: 3, radius: 2.4, period: 1.4, signal: { quiet: palette.amber, gate: "event", alert: 0.5 } });
    radio.object.position.set(0, 1.8, 0);
    source.add(radio.object);
    source.position.set(4.5, 0, -3.5);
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
        radio.update(beat.time, 1);
        marksStory.update(beat);
      },
    };
  },
};
