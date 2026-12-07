import { BRAND } from "../lib/brand";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-rule bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink-2">
            Event-driven edge intelligence: real-time perception and closed-loop control at milliwatts, trained on your best operators.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:gap-x-12">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-ink-2 transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
          <a href="#contact" className="text-ink-2 transition-colors hover:text-ink">
            Contact
          </a>
          <a href={`mailto:${BRAND.email}`} className="col-span-2 break-all text-ink-2 transition-colors hover:text-ink">
            {BRAND.email}
          </a>
        </nav>
      </div>
      <div className="border-t border-rule">
        <p className="mx-auto max-w-7xl px-5 py-6 font-mono text-xs text-ink-3 sm:px-8">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
