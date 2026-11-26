"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function motionSnapshot() {
  return !window.matchMedia(QUERY).matches;
}

function serverSnapshot() {
  return false;
}

/* False on the server and for a reader who prefers reduced motion, and it follows the setting when it changes. */
export function useMotionEnabled() {
  return useSyncExternalStore(subscribe, motionSnapshot, serverSnapshot);
}
