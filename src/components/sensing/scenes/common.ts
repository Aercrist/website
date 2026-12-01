import { Group, Vector3 } from "three";
import type { Kit } from "../gl/kit";
import type { Anchor, Beat, CameraRig } from "../gl/types";

/* What every industry scene shares: the node placed somewhere in its world, and the story's three marks: a marker
   where the event is, a link drawn from there to the node, and the alert beam leaving the node's antenna. */

export const CAMERA: CameraRig = { yaw: -0.62, pitch: 0.5, distance: 10, target: [0, 0.6, 0], fov: 34 };

/** The loop every industry scene uses, so a viewer switching between them keeps one rhythm. */
export const DURATIONS = { quiet: 4.6, event: 2, alert: 3, settle: 1.8 };

export function placeNode(kit: Kit, root: Group, at: Vector3, scale: number, turn = 0) {
  const node = kit.node();
  node.group.position.copy(at);
  node.group.scale.setScalar(scale);
  node.group.rotation.y = turn;
  root.add(node.group);
  const mast = node.mastTop.clone().applyAxisAngle(new Vector3(0, 1, 0), turn).multiplyScalar(scale).add(at);
  return { node, mast };
}

export function story(kit: Kit, root: Group, o: { mast: Vector3; spot: Vector3; lift?: number; beam?: number; marker?: number }) {
  const marker = o.marker === 0 ? null : kit.marker(o.marker ?? 1);
  if (marker) {
    marker.object.position.copy(o.spot);
    root.add(marker.object);
  }
  const link = kit.link();
  link.set(o.spot, o.mast, o.lift ?? 1);
  root.add(link.object);
  const beam = kit.beam(o.beam ?? 6);
  beam.object.position.copy(o.mast);
  root.add(beam.object);
  return {
    update(beat: Beat) {
      marker?.update(beat.time, beat.event);
      link.update(beat.phase === "quiet" ? 0 : beat.phase === "event" ? Math.min(1, beat.p * 1.4) : 1);
      beam.update(beat.alert);
    },
  };
}

/** A live readout of what the node hears or feels, standing above the scene and turned to the camera. */
export function readout(kit: Kit, root: Group, at: Vector3, length = 3) {
  const trace = kit.trace({ length, height: 0.4, opacity: 0.75 });
  trace.object.position.copy(at);
  trace.object.rotation.y = CAMERA.yaw;
  root.add(trace.object);
  return trace;
}

/** The two labels every scene carries: the node, always; the alert tag, once the alert is sent. */
export function anchors(mast: Vector3, spot: Vector3): Anchor[] {
  return [
    { id: "node", at: mast.clone().add(new Vector3(0, 0.25, 0)), show: "always" },
    { id: "alert", at: spot.clone().add(new Vector3(0, 0.5, 0)), show: ["alert", "settle"] },
  ];
}
