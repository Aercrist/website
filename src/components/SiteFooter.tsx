import Image from "next/image";
import Link from "next/link";
import { CONTACT_EMAIL, FILES, GROUPS, X_PROFILE, type SiteLink } from "@/lib/site-map";

/* The footer lists every link in the site map (src/lib/site-map.ts), so it is also the way round the menus for
   readers without script. */

function FooterLink({ link }: { link: SiteLink }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (link.plain) return <a href={link.href}>{link.label}</a>;
  return <Link href={link.href}>{link.label}</Link>;
}

export function SiteFooter() {
  return (
    <footer className="footer band-night relative overflow-hidden">
      <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
      <div aria-hidden className="footer__glow pointer-events-none absolute inset-x-0 bottom-0" />
      <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
      <div className="container relative">
        <Link href="/" className="footer__mark" aria-label="Aercrist home">
          <Image src="/press/logos/aercrist-lockup-mint.svg" alt="" width={2454} height={820} unoptimized />
        </Link>
        <div className="footer__cols">
          {GROUPS.map((group) => (
            <nav key={group.id} className="footer__col" aria-label={group.label}>
              <h2 className="footer__head">{group.label}</h2>
              {group.sections.map((section, i) => (
                <ul key={section.label || i} className="footer__list">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink link={link} />
                    </li>
                  ))}
                </ul>
              ))}
            </nav>
          ))}
          <div className="footer__col">
            <h2 className="footer__head">Files</h2>
            <ul className="footer__list">
              {FILES.map((link) => (
                <li key={link.href}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
            <h2 className="footer__head footer__head--gap">Write to us</h2>
            <ul className="footer__list">
              <li>
                <a href={`mailto:${CONTACT_EMAIL}?subject=Aercrist`}>{CONTACT_EMAIL}</a>
              </li>
              <li>
                <FooterLink link={X_PROFILE} />
              </li>
            </ul>
          </div>
        </div>
        <p className="footer__legal">
          © 2026 Aercrist, Inc. Delaware. Cape Town, South Africa. Building with partners across the United States,
          Europe, Singapore and Australia.
        </p>
      </div>
    </footer>
  );
}
