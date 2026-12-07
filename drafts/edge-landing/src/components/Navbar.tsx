import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { buttonClass } from "./Button";

export const NAV_LINKS = [
  { label: "Capabilities", href: "#capabilities" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Commercial Model", href: "#commercial-model" },
  { label: "FAQ", href: "#faq" },
];

/** Sticky top bar: the mark, four anchors and the two asks. Below 64rem the anchors fold into a menu. */
export function Navbar({ onInvestorDeck }: { onInvestorDeck: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const investor = () => {
    setOpen(false);
    onInvestorDeck();
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur transition-colors ${
        scrolled ? "border-rule bg-surface/85" : "border-transparent bg-canvas/70"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-signal"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <button type="button" onClick={investor} className={buttonClass("secondary", "py-2")}>
            Investor Deck
          </button>
          <a href="#contact" className={buttonClass("primary", "py-2")}>
            Book a Pilot Scope
          </a>
        </div>

        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-rule-strong bg-surface px-3 text-sm font-medium text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          Menu
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            {open ? <path d="M4 4l8 8M12 4l-8 8" /> : <path d="M2.5 5h11M2.5 11h11" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-rule bg-surface px-5 pb-5 lg:hidden">
          <ul className="py-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-2 py-3 text-base font-medium text-ink hover:bg-sunken"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="grid gap-2">
            <a href="#contact" onClick={() => setOpen(false)} className={buttonClass("primary")}>
              Book a Pilot Scope
            </a>
            <button type="button" onClick={investor} className={buttonClass("secondary")}>
              Investor Deck
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
