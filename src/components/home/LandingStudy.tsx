"use client";

import { useState } from "react";
import { DesignSpace, type LeanKey } from "./DesignSpace";
import { FreeStudy } from "./FreeStudy";

/* The landing page's two halves that talk to each other: the design space, and the free-study request that
   carries the balance picked on it. */
export function LandingStudy() {
  const [lean, setLean] = useState<LeanKey>("balanced");
  return (
    <>
      <section className="land-space" aria-label="The design space">
        <div className="container">
          <DesignSpace onLean={setLean} />
        </div>
      </section>
      <FreeStudy lean={lean} />
    </>
  );
}
