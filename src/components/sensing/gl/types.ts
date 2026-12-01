import type { Group, Object3D, Vector3 } from "three";
import type { Kit } from "./kit";

/* The contract every sensing scene keeps (DESIGN.md, "Signal treatment"). A scene tells one story on a loop:
   quiet (green and teal only) → event (amber) → alert (magenta) → settle, so the loop does not pop. The engine
   owns the clock and writes the event and alert envelopes into shared uniforms; scenes only read them. */

export type Phase = "quiet" | "event" | "alert" | "settle";

export type Beat = {
  /** Seconds since the scene started. */
  time: number;
  /** Seconds since the last frame (0 for a still). */
  dt: number;
  phase: Phase;
  /** Progress through the current phase, 0 to 1. */
  p: number;
  /** 0 to 1: rises at the start of the event, holds through the alert, falls in the settle. */
  event: number;
  /** 0 to 1: rises at the start of the alert, falls in the settle. */
  alert: number;
  /** Which loop this is, from 0; scenes seed their randomness with it so every loop can differ yet be replayed. */
  loop: number;
  /** When each phase of this loop starts, in the same seconds as `time`, so effects stay a pure function of time. */
  starts: Record<Phase, number>;
};

/** Where the pointer touches the scene's ground plane, if it does. */
export type Pointer = { active: boolean; x: number; z: number; moved: number };

export type Anchor = { id: string; at: Vector3 | Object3D; show: Phase[] | "always" };

export type Built = {
  root: Group;
  anchors?: Anchor[];
  update(beat: Beat, pointer: Pointer): void;
};

export type CameraRig = {
  /** Radians round the vertical axis, 0 looking down −z. */
  yaw: number;
  /** Radians above the horizon. */
  pitch: number;
  distance: number;
  target?: [number, number, number];
  fov?: number;
};

export type SceneDef = {
  id: string;
  durations?: Partial<Record<Phase, number>>;
  camera: CameraRig;
  build(kit: Kit): Built;
};
