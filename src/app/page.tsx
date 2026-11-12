// Stealth page (11 Nov 2026). The full site is kept on the `full-site` branch; merge or revert to bring it back.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

const CONTACT = "partners@aercrist.com";

export default function Page() {
  return (
    <section className="stealth" aria-labelledby="stealth-title">
      <div className="stealth__inner">
        <h1 id="stealth-title" className="stealth__logo">
          <img src="/press/logos/aercrist-lockup-mint.svg" alt="Aercrist" width={2454} height={820} />
        </h1>
        <p className="stealth__line">Custom ASICs for companies that build their own AI models.</p>
        <p className="stealth__sub">Faster inference. Your IP, protected in silicon.</p>
        <p className="stealth__links">
          <a className="stealth__contact" href={`mailto:${CONTACT}?subject=Aercrist`}>
            {CONTACT}
          </a>
          {/* /market is a static page in public/market, so a plain link, not next/link */}
          <a className="stealth__contact" href="/market">
            Market map
          </a>
          <Link className="stealth__contact" href="/blog/four-tpus-one-year-specialised-silicon">
            Blog
          </Link>
          <Link className="stealth__contact" href="/press">
            Press kit
          </Link>
        </p>
      </div>
    </section>
  );
}
