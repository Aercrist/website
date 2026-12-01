import { Group, Vector3 } from "three";
import { seeded } from "../gl/kit";
import type { SceneDef } from "../gl/types";

/* The home page hero: one sensing node on a field of dithered ground, listening. Faint glyphs for the four kinds
   of input it hears (sound, vision, heat, radio) drift around it and it pings the ground on a slow period. On
   each loop something happens somewhere on the field: the ground ripples amber, a marker finds the place, a link
   draws from there to the node, and the alert leaves the antenna in magenta. Then it settles and listens again.
   Moving the pointer over the field makes a teal disturbance the node notices. Illustrative, not a product. */

const YAW = -0.5;

/* Where events can happen, as (across, into) the view from the camera, so every spot stays on screen and clear of
   the headline at the bottom left. Converted to ground coordinates below. */
const SPOTS: [number, number][] = [
  [-4.5, 0.5],
  [-3, 3],
  [-6, 2],
  [1.6, 3.4],
  [-1.5, 4.5],
  [-5, 4],
].map(([across, into]) => [
  across * Math.cos(YAW) - into * Math.sin(YAW),
  -across * Math.sin(YAW) - into * Math.cos(YAW),
]);

const PING = 3.4;

export const heroScene: SceneDef = {
  id: "hero",
  camera: { yaw: YAW, pitch: 0.44, distance: 12.5, target: [0, 0.5, 0], fov: 34 },
  durations: { quiet: 5.6, event: 1.9, alert: 2.8, settle: 2 },
  build(kit) {
    const root = new Group();
    const high = kit.tier === "high";

    const ground = kit.terrain({ width: 48, depth: 36, segments: high ? 220 : 120, clear: [0, 0, 1.6] });
    root.add(ground.object);

    const node = kit.node();
    root.add(node.group);
    const mast = node.mastTop.clone();

    const pulses = kit.pulse({ count: 3, radius: 6, period: PING });
    pulses.object.position.y = 0.02;
    root.add(pulses.object);

    const glyphs = (
      [
        ["sound", -2, 1.5, 0.7],
        ["vision", 1.5, 1.1, -1.3],
        ["heat", -1, 1.9, -1.7],
        ["radio", 1.4, 2.2, 1.1],
      ] as const
    ).map(([kind, x, y, z], i) => {
      const g = kit.glyph(kind, 0.55);
      g.object.position.set(x, y, z);
      g.object.rotation.y = heroScene.camera.yaw + (kind === "vision" ? -0.9 : 0);
      root.add(g.object);
      return { ...g, y, i };
    });

    const marker = kit.marker(1.3);
    root.add(marker.object);
    const link = kit.link();
    root.add(link.object);
    const beam = kit.beam(8);
    beam.object.position.copy(mast);
    root.add(beam.object);

    let shownLoop = -1;
    const spot = new Vector3();
    let notice = 0;
    let lastRipple = -10;
    let rippleSlot = 0;

    return {
      root,
      update(beat, pointer) {
        const t = beat.time;

        // The node pings the ground on a slow period (two slots, so one ring can fade while the next starts).
        const n = Math.floor(t / PING);
        ground.ripple(1, 0, 0, n * PING, 0.5, "teal");
        ground.ripple(2, 0, 0, (n - 1) * PING, 0.5, "teal");

        // Each loop picks where its event happens; a function of the loop number, so posters can replay it.
        if (beat.loop !== shownLoop) {
          shownLoop = beat.loop;
          const rnd = seeded(beat.loop * 7919 + 13);
          const [x, z] = SPOTS[Math.floor(rnd() * SPOTS.length)];
          spot.set(x, 0, z);
          marker.object.position.copy(spot);
          link.set(spot.clone().setY(0.1), mast, 1.5);
        }
        ground.ripple(0, spot.x, spot.z, beat.starts.event, 1.4, "amber");

        // The pointer disturbs the ground; the node notices.
        if (pointer.active && pointer.moved > 0.8 && t - lastRipple > 0.45) {
          ground.ripple(3 + (rippleSlot++ % 3), pointer.x, pointer.z, t, 0.8, "teal");
          lastRipple = t;
          notice = 1;
        }
        notice *= Math.exp(-beat.dt * 1.2);

        node.update(t, Math.min(1, 0.2 + notice * 0.55 + beat.event * 0.8));
        pulses.update(t, 0.5 + beat.alert * 0.7);
        marker.update(t, beat.event);
        const draw = beat.phase === "quiet" ? 0 : beat.phase === "event" ? Math.min(1, beat.p * 1.3) : 1;
        link.update(draw);
        beam.update(beat.alert);

        for (const g of glyphs) {
          g.object.position.y = g.y + Math.sin(t * 0.6 + g.i * 1.7) * 0.09;
          g.material.uniforms.uOpacity.value = 0.28 + 0.14 * Math.sin(t * 0.9 + g.i * 2.3);
        }
      },
    };
  },
};
