import Image from "next/image";
import Link from "next/link";
import { mailBen } from "@/lib/silicon/contact";

export function SiteHeader() {
  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-between gap-3 border-b border-si-hair bg-si-night/90 px-5 py-3 backdrop-blur-md">
      <Link href="/" className="inline-flex shrink-0 items-center">
        <Image
          src="/images/aercrist-logo.png"
          alt="Aercrist"
          width={1355}
          height={528}
          priority
          className="h-7 w-auto sm:h-8 md:h-9"
        />
      </Link>
      <nav className="flex items-center gap-3 text-[13px] sm:gap-5 sm:text-sm">
        <Link href="/leak-detection" className="text-si-mist hover:text-si-paper">
          Leak detection
        </Link>
        <Link href="/about" className="text-si-mist hover:text-si-paper">
          About
        </Link>
        <a href={mailBen()} className="text-si-teal hover:underline">
          Email Ben
        </a>
      </nav>
    </header>
  );
}
