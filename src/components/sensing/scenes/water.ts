import { BoxGeometry, Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, readout, story } from "./common";

/* Water utilities: a cutaway of a buried main with a node clamped on top. It listens; a leak starts down the pipe,
   rings of sound run along it, the node places it, and the alert goes to the crew (the marker on the surface
   above the leak is where they dig). */

export const waterScene: SceneDef = {
  id: "water",
  camera: { ...CAMERA, target: [0, -0.2, 0], distance: 11 },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 24, depth: 16, segments: kit.tier === "high" ? 160 : 100, relief: 0.25, clear: [0, 0, 2.4] });
    root.add(ground.object);

    // The trench: an outline of the cut, and the main inside it.
    const cut = kit.wire(new BoxGeometry(13, 2.2, 3), palette.teal, 0.35);
    cut.position.set(0, -1.1, 0);
    root.add(cut);
    const y = -1.3;
    root.add(kit.tube(new Vector3(-7.5, y, 0), new Vector3(7.5, y, 0), 0.34, palette.green, { rings: 14 }));

    const { node, mast } = placeNode(kit, root, new Vector3(-1.6, y + 0.36, 0), 0.42);
    const leak = new Vector3(3.4, y, 0);

    const rings = kit.pulse({ count: 4, radius: 1.4, period: 1.2, vertical: true, signal: { quiet: palette.amber, gate: "event", alert: 0.5 } });
    rings.object.position.copy(leak);
    root.add(rings.object);
    const spray = kit.plume({ quiet: palette.amber, gate: "event", alert: 0.4, count: 160, height: 0.9, spread: 0.5, speed: 0.6, size: 2.4 });
    spray.object.position.copy(leak).add(new Vector3(0, 0.3, 0));
    root.add(spray.object);

    const marks = story(kit, root, { mast, spot: new Vector3(leak.x, 0.02, 0), lift: 1.2, beam: 6, marker: 1.1 });
    const sound = readout(kit, root, new Vector3(-1.6, 1.9, 0), 3);

    return {
      root,
      anchors: anchors(mast, new Vector3(leak.x, 0, 0)),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        rings.update(beat.time, 1);
        marks.update(beat);
        sound.set(0.12 + 0.55 * beat.event * (1 - 0.6 * beat.alert), 0.7 * beat.event);
        ground.ripple(0, leak.x, 0, beat.starts.event, 1, "amber");
      },
    };
  },
};
