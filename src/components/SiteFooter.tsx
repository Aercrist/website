import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:partners@aercrist.com?subject=Aercrist";

const LINKS = [
  { label: "Sensing", href: "/" },
  { label: "Industries", href: "/#industries" },
  { label: "Model on Chip", href: "/model-on-chip" },
  { label: "About", href: "/about" },
  { label: "Press", href: "/press" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteFooter() {
  return (
    <footer className="footer band-night relative overflow-hidden">
      <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
      <div aria-hidden className="footer__glow pointer-events-none absolute inset-x-0 bottom-0" />
      <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
      <div className="container relative">
        <Link href="/" className="footer__mark" aria-label="Aercrist home">
          <Image
            src="/press/logos/aercrist-lockup-mint.svg"
            alt=""
            width={2454}
            height={820}
            unoptimized
          />
        </Link>
        <ul className="footer__links">
          {LINKS.map((link) => (
            <li key={link.href}>
              {link.href.includes("#") ? <a href={link.href}>{link.label}</a> : <Link href={link.href}>{link.label}</Link>}
            </li>
          ))}
          <li>
            <a href={MAILTO}>partners@aercrist.com</a>
          </li>
        </ul>
        <p className="footer__legal">Aercrist, Inc. Delaware. Cape Town, South Africa.</p>
      </div>
    </footer>
  );
}
