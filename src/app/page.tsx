// Stealth page (11 Nov 2026). The full site is kept on the `full-site` branch; merge or revert to bring it back.

const CONTACT = "partners@aercrist.com";

export default function Page() {
  return (
    <section className="stealth" aria-labelledby="stealth-title">
      <div className="stealth__inner">
        <svg className="stealth__mark" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 6 L26 26 H21.2 L19.2 21 H12.8 L10.8 26 H6 Z M14.4 17.2 H17.6 L16 13.2 Z" />
        </svg>
        <h1 id="stealth-title" className="stealth__name">
          Aercrist
        </h1>
        <p className="stealth__line">Custom AI silicon for companies that own their models.</p>
        <p className="stealth__status">In stealth</p>
        <a className="stealth__contact" href={`mailto:${CONTACT}?subject=Aercrist`}>
          {CONTACT}
        </a>
      </div>
    </section>
  );
}
