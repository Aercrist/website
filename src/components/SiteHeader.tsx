import Image from "next/image";
import Link from "next/link";
import { SiteNav, type NavLabel } from "@/components/SiteNav";

/* Mast for the night-band pages: mint lockup on graphite, then the same nav as the rest of the site. */

export function SiteHeader({ current }: { current?: NavLabel }) {
  return (
    <div className="site-head">
      <Link href="/" className="site-head__logo" aria-label="Aercrist home">
        <Image
          src="/press/logos/aercrist-lockup-mint.svg"
          alt=""
          width={2454}
          height={820}
          unoptimized
        />
      </Link>
      <SiteNav current={current} />
    </div>
  );
}
