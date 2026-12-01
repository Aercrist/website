import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/* Every React page: the header band, the page's own content as <main>, the footer. The tone matches the page's
   first section, so the header reads as part of it: night above night heroes, paper above paper pages. */

export function PageFrame({ tone, children }: { tone: "night" | "paper"; children: ReactNode }) {
  return (
    <>
      <SiteHeader tone={tone} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
