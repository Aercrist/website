import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

/* The site's one header: the lockup and the navigation, as its own band above each page's first section.
   tone="night" (mint lockup on graphite) sits above night heroes; tone="paper" (black lockup) above paper pages.
   overlay makes the band transparent, for a first section that runs underneath it. */

export function SiteHeader({ tone, overlay }: { tone: "night" | "paper"; overlay?: boolean }) {
  const className = ["mast", tone === "night" && "band-night", overlay && "mast--overlay"].filter(Boolean).join(" ");
  return (
    <header className={className}>
      <div className="container mast__row">
        <Link href="/" className="mast__logo" aria-label="Aercrist home">
          <Image
            src={tone === "night" ? "/press/logos/aercrist-lockup-mint.svg" : "/press/logos/aercrist-lockup-black.svg"}
            alt=""
            width={2454}
            height={820}
            unoptimized
            preload
          />
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
