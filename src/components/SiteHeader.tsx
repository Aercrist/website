import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export function SiteHeader() {
  return (
    <header className="nav">
      <nav className="nav__pill band-night" aria-label="Main">
        <Link href="/" className="nav__home" aria-label="Aercrist home">
          <Image src="/images/aercrist-logo.png" alt="Aercrist" width={1355} height={528} priority />
        </Link>
        <ul className="nav__links">
          <li>
            <Link href="/about" className="nav__link">
              About
            </Link>
          </li>
          <li>
            {/* /market is a static page in public/market, so a plain link, not next/link */}
            <a href="/market" className="nav__link">
              Market<span className="nav__long">&nbsp;map</span>
            </a>
          </li>
          <li className="nav__hide-sm">
            <Link href="/press" className="nav__link">
              Press
            </Link>
          </li>
          <li>
            <a href={MAILTO} className="nav__link">
              Email Ben
            </a>
          </li>
          <li className="nav__action">
            <Link href="/#interest" className="btn btn--small">
              Register interest
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
