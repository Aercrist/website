import Image from "next/image";
import Link from "next/link";
import { INFO_EMAIL } from "@/lib/silicon/contact";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/leak-detection", label: "Leak detection" },
  { href: "/applications", label: "Applications" },
  { href: "/about", label: "About" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-si-hair bg-si-night text-si-mist">
      <div className="mx-auto flex w-full max-w-[76rem] flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <Image
            src="/images/aercrist-logo.png"
            alt="Aercrist"
            width={1355}
            height={528}
            className="h-8 w-auto"
          />
          <p className="mt-3 max-w-[36ch] text-sm leading-relaxed">
            Custom AI chips for drones and other aircraft, and acoustic gas-leak detection.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-1 text-sm sm:flex sm:gap-6">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center hover:text-si-paper">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="text-sm">
          <a
            href={`mailto:${INFO_EMAIL}`}
            className="inline-flex min-h-11 items-center text-si-teal underline-offset-4 hover:underline"
          >
            {INFO_EMAIL}
          </a>
          <p className="mt-1 text-xs">© 2026 Aercrist</p>
        </div>
      </div>
    </footer>
  );
}
