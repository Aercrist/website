import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:info@aercrist.com?subject=Aercrist";

export function SiteHeader() {
  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-between border-b border-si-hair bg-si-night/90 px-5 py-3 backdrop-blur-md">
      <Link href="/" className="inline-flex items-center">
        <Image
          src="/images/aercrist-logo.png"
          alt="Aercrist"
          width={1355}
          height={528}
          priority
          className="h-8 w-auto md:h-9"
        />
      </Link>
      <nav className="flex items-center gap-5 text-sm">
        <Link href="/about" className="text-si-mist hover:text-si-paper">
          About
        </Link>
        <Link href="/#interest" className="text-si-mist hover:text-si-paper">
          Register interest
        </Link>
        <a href={MAILTO} className="text-si-teal hover:underline">
          Email Ben
        </a>
      </nav>
    </header>
  );
}
