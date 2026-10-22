import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export function SiteFooter() {
  return (
    <footer className="footer band-night">
      <div className="container">
        <Link href="/" className="footer__mark" aria-label="Aercrist home">
          <Image src="/images/aercrist-logo.png" alt="Aercrist" width={1355} height={528} />
        </Link>
        <ul className="footer__links">
          <li>
            <Link href="/about">About</Link>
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
