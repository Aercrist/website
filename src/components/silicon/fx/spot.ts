"use client";

import type { PointerEvent } from "react";

export function spotMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--si-x", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--si-y", `${event.clientY - rect.top}px`);
}
