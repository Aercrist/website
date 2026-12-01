import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/* Every React page: the header band, the page's own content as <main>, the footer. The tone matches the page's
   first section, so the header reads as part of it: night above night heroes, paper above paper pages. overlay lets
   the first section run underneath the header (the home hero's scene does). */

export function PageFrame({ tone, overlay, children }: { tone: "night" | "paper"; overlay?: boolean; children: ReactNode }) {
  return (
    <>
      <SiteHeader tone={tone} overlay={overlay} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
