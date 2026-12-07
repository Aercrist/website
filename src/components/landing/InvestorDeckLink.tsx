"use client";

import type { ReactNode } from "react";

/* "Investor Deck", wherever it sits on the landing page: a link to the pilot form that also tells the form to
   preselect Investor (PilotIntake listens for this event). Without script it is still a plain link to the form. */

export const INVESTOR_EVENT = "aercrist:investor";

export function InvestorDeckLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href="#contact" className={className} onClick={() => window.dispatchEvent(new Event(INVESTOR_EVENT))}>
      {children}
    </a>
  );
}
