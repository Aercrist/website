import { Group, Object3D, Vector3 } from "three";
import type { SceneDef } from "../gl/types";
import { CAMERA, DURATIONS, placeNode } from "./common";

/* Autonomy: an uncrewed ground vehicle runs one lap of a haul loop per beat, with the sensor-processor on its deck.
   Its acoustic rings and forward vision run all the time at the sentinel level. A rock lands on the track ahead
   (event); the on-chip policy steers round it and the compact event record goes out (alert); the vehicle rejoins
   the loop. One lap per loop, so the story repeats without a jump. */

const RX = 3.9;
const RZ = 2.3;
const ROCK_U = 0.6;
const SWERVE = 0.9;

/** Position on the loop for u in 0..1, pushed outward by `out`. */
function along(u: number, out = 0) {
  const a = u * Math.PI * 2;
  const x = Math.cos(a);
  const z = Math.sin(a);
  // The outward normal of the ellipse, normalised.
  const nx = x / RX;
  const nz = z / RZ;
  const n = Math.hypot(nx, nz) || 1;
  return new Vector3(x * RX + (nx / n) * out, 0, z * RZ + (nz / n) * out);
}

/** How far the vehicle steers out at u: a smooth bump round the rock. */
const steer = (u: number) => SWERVE * Math.exp(-(((u - ROCK_U) / 0.07) ** 2));

export const autonomyScene: SceneDef = {
  id: "autonomy",
  camera: { ...CAMERA, pitch: 0.62, distance: 11.5, target: [0, 0.2, 0] },
  durations: DURATIONS,
  build(kit) {
    const root = new Group();
    const { palette } = kit;
    const ground = kit.terrain({ width: 26, depth: 18, segments: kit.tier === "high" ? 160 : 100, relief: 0.12, flow: 0 });
    root.add(ground.object);

    // The haul loop: its two edges in teal, the planned centre line dashed and moving.
    const loop = (out: number) => {
      const p: number[] = [];
      for (let i = 0; i < 128; i++) {
        const a = along(i / 128, out);
        const b = along((i + 1) / 128, out);
        p.push(a.x, 0.02, a.z, b.x, 0.02, b.z);
      }
      return p;
    };
    root.add(kit.segs([...loop(-0.55), ...loop(0.55)], palette.teal, 0.35));
    const plan = kit.signalLine(loop(0), { quiet: palette.green, opacity: 0.5, dash: 60 });
    root.add(plan.object);

    // The detour the policy computes, drawn only while the alert is out.
    const detour: number[] = [];
    for (let i = 0; i < 40; i++) {
      const u0 = ROCK_U - 0.16 + (i / 40) * 0.32;
      const u1 = ROCK_U - 0.16 + ((i + 1) / 40) * 0.32;
      const a = along(u0, steer(u0));
      const b = along(u1, steer(u1));
      detour.push(a.x, 0.04, a.z, b.x, 0.04, b.z);
    }
    root.add(kit.signalLine(detour, { quiet: palette.teal, gate: "alert", alert: 1, opacity: 0.9 }).object);

    // Spoil heaps inside the loop and berms outside it.
    root.add(
      kit.blocks(
        [
          { at: [-1.2, 0.35, -0.2], size: [1.6, 0.7, 1.1] },
          { at: [1.1, 0.25, 0.4], size: [1.2, 0.5, 0.9] },
          { at: [-5.6, 0.3, 2.2], size: [1.4, 0.6, 1] },
          { at: [5.4, 0.4, -2.6], size: [1.2, 0.8, 1.2] },
        ],
        palette.deep,
        { opacity: 0.3, edges: 0.55 },
      ),
    );

    // The rock: it lands on the track at the event and is gone by the next lap.
    const rockAt = along(ROCK_U);
    const rock = kit.signalLine(
      (() => {
        const p: number[] = [];
        const s = 0.32;
        const c = [
          [-s, 0, -s],
          [s, 0, -s],
          [s, 0, s],
          [-s, 0, s],
        ];
        for (let i = 0; i < 4; i++) {
          const [x, , z] = c[i];
          const [x2, , z2] = c[(i + 1) % 4];
          p.push(x, 0, z, x2, 0, z2, x, 0, z, 0, s * 1.4, 0);
        }
        return p;
      })(),
      { quiet: palette.amber, gate: "event", event: 1, alert: 0.4 },
    );
    rock.object.position.copy(rockAt);
    root.add(rock.object);
    const marker = kit.marker(1.3);
    marker.object.position.copy(rockAt);
    root.add(marker.object);

    // The vehicle: a hull on four wheels, the node on its deck, the forward camera's frustum and the acoustic rings.
    const vehicle = new Group();
    vehicle.add(kit.blocks([{ at: [0, 0.32, 0], size: [1.1, 0.3, 0.66] }], palette.green, { opacity: 0.35, edges: 0.85 }));
    const wheels: Group[] = [];
    for (const [x, z] of [
      [-0.38, -0.38],
      [0.38, -0.38],
      [-0.38, 0.38],
      [0.38, 0.38],
    ]) {
      const p: number[] = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const b = ((i + 1) / 20) * Math.PI * 2;
        p.push(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, Math.cos(b) * 0.17, Math.sin(b) * 0.17, 0);
      }
      p.push(-0.17, 0, 0, 0.17, 0, 0, 0, -0.17, 0, 0, 0.17, 0);
      const wheel = new Group();
      wheel.add(kit.segs(p, palette.teal, 0.8));
      wheel.position.set(x, 0.17, z);
      vehicle.add(wheel);
      wheels.push(wheel);
    }
    const { node, mast } = placeNode(kit, vehicle, new Vector3(-0.1, 0.48, 0), 0.22, 0);
    const eye = kit.glyph("vision", 0.7);
    eye.object.position.set(0.56, 0.4, 0);
    vehicle.add(eye.object);
    const rings = kit.pulse({ count: 3, radius: 2.2, period: 1.6, signal: { quiet: palette.teal, event: 0.6, alert: 1 } });
    rings.object.position.y = 0.05;
    vehicle.add(rings.object);
    const beam = kit.beam(4.5);
    beam.object.position.copy(mast);
    vehicle.add(beam.object);
    const nodeAnchor = new Object3D();
    nodeAnchor.position.copy(mast).add(new Vector3(0, 0.25, 0));
    vehicle.add(nodeAnchor);
    root.add(vehicle);

    const lap = DURATIONS.quiet + DURATIONS.event + DURATIONS.alert + DURATIONS.settle;
    // Where the vehicle is when the loop starts, so the rock is just ahead of it when the event begins.
    const u0 = ROCK_U - (DURATIONS.quiet + DURATIONS.event * 0.9) / lap;

    return {
      root,
      anchors: [
        { id: "node", at: nodeAnchor, show: "always" },
        { id: "alert", at: rockAt.clone().add(new Vector3(0, 0.6, 0)), show: ["alert", "settle"] },
      ],
      update(beat) {
        const t = beat.time - beat.starts.quiet;
        const u = (((u0 + t / lap) % 1) + 1) % 1;
        const here = along(u, steer(u));
        const ahead = along(u + 0.004, steer(u + 0.004));
        vehicle.position.copy(here);
        vehicle.rotation.y = Math.atan2(-(ahead.z - here.z), ahead.x - here.x);
        for (const wheel of wheels) wheel.rotation.z = -t * 9;
        node.update(beat.time, 0.25 + 0.75 * beat.event);
        rings.update(beat.time, 0.35 + 0.65 * beat.event);
        marker.update(beat.time, beat.event);
        beam.update(beat.alert);
      },
    };
  },
};
