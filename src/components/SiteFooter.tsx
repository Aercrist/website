import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export function SiteFooter() {
  return (
    <footer className="footer band-night relative overflow-hidden">
      <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
      <div aria-hidden className="footer__glow pointer-events-none absolute inset-x-0 bottom-0" />
      <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
      <div className="container relative">
        <Link href="/" className="footer__mark" aria-label="Aercrist home">
          <Image src="/images/aercrist-logo.png" alt="Aercrist" width={1355} height={528} />
        </Link>
        <ul className="footer__links">
          <li>
            <Link href="/about">About</Link>
          </li>
          <li>
            <Link href="/press">Press</Link>
          </li>
          <li>
            <a href="/market">Market map</a>
          </li>
          <li>
            <Link href="/#interest">Register interest</Link>
          </li>
          <li>
            <a href={MAILTO}>ben@aercrist.com</a>
          </li>
          <li>
            <a href="https://x.com/benblainex" target="_blank" rel="noopener noreferrer">
              @benblainex on X
            </a>
          </li>
        </ul>
        <p className="footer__legal">Aercrist, Cape Town, South Africa. Founded 2026.</p>
      </div>
    </footer>
  );
}
