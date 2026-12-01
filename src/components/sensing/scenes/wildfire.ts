import { Group, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { anchors, CAMERA, DURATIONS, placeNode, story } from "./common";

/* Wildfire: a forested ridge at night, held still. A node on a solar pole watches; heat and smoke start on the far
   slope, the node takes a bearing on it and sends it. */

export const wildfireScene: SceneDef = {
  id: "wildfire",
  camera: { ...CAMERA, yaw: -0.45, pitch: 0.42, distance: 13, target: [0, 1, -1] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 30, depth: 22, segments: kit.tier === "high" ? 200 : 120, relief: 3, flow: 0 });
    root.add(ground.object);
    const at = (x: number, z: number) => new Vector3(x, ground.heightAt(x, z), z);

    // Trees: small line spires standing on the ground, thinned where the ground is low.
    const trees: number[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) {
      const x = (rnd() - 0.5) * 22;
      const z = (rnd() - 0.5) * 16;
      const p = at(x, z);
      if (p.y < -0.2) continue;
      const h = 0.35 + rnd() * 0.35;
      trees.push(p.x, p.y, p.z, p.x, p.y + h, p.z);
      trees.push(p.x - h * 0.25, p.y + h * 0.3, p.z, p.x, p.y + h, p.z, p.x + h * 0.25, p.y + h * 0.3, p.z, p.x, p.y + h, p.z);
    }
    root.add(kit.segs(trees, palette.green, 0.4));

    const base = at(-3.5, 2.5);
    root.add(kit.segs([base.x, base.y, base.z, base.x, base.y + 1.4, base.z], palette.teal, 0.8));
    root.add(kit.blocks([{ at: [base.x + 0.35, base.y + 1.1, base.z], size: [0.5, 0.04, 0.35] }], palette.teal, { opacity: 0.4, edges: 0.8 }));
    const { node, mast } = placeNode(kit, root, base.clone().add(new Vector3(0, 1.42, 0)), 0.3, 0.3);

    const fire = at(4.5, -4.5);
    const heat = kit.glowPlane(3, { quiet: palette.amber, gate: "event", opacity: 0.9 });
    heat.object.position.copy(fire).add(new Vector3(0, 0.05, 0));
    root.add(heat.object);
    const smoke = kit.plume({ quiet: palette.amber, gate: "event", alert: 0.2, count: 300, height: 4, spread: 1.6, speed: 0.22, size: 4 });
    smoke.object.position.copy(fire);
    root.add(smoke.object);
    const marks = story(kit, root, { mast, spot: fire.clone().add(new Vector3(0, 0.2, 0)), lift: 1.6, beam: 6, marker: 1.4 });

    return {
      root,
      anchors: anchors(mast, fire),
      update(beat) {
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        marks.update(beat);
        ground.ripple(0, fire.x, fire.z, beat.starts.event, 0.8, "amber");
      },
    };
  },
};
