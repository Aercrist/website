import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist designs AI cores around a company's own model, measured on that model before any silicon. Ben Blaine founded the company in Cape Town.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company", detail: "Aercrist, Inc., Delaware" },
  { term: "Based in", detail: "Cape Town, South Africa" },
  { term: "Founder", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "What we do", detail: "AI cores designed around a company's own model" },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  { term: "Contact", detail: "ben@aercrist.com", href: MAILTO },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Aercrist",
    legalName: "Aercrist, Inc.",
    url: "https://aercrist.com",
    founder: {
      "@type": "Person",
      name: "Ben Blaine",
      jobTitle: "Founder",
      sameAs: ["https://x.com/benblainex", "https://github.com/benblaine", "https://benblaine.org"],
    },
    email: "ben@aercrist.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cape Town",
      addressCountry: "ZA",
    },
    description:
      "Aercrist designs AI cores around a company's own model, measured on that model before any silicon. The cores load the customer's weights, so a retrain runs on the cores they already have.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero band-night">
        <div className="container cols hero__grid">
          <h1>About Aercrist.</h1>
          <div className="hero__side">
            <p className="lead">
              We design AI cores around a company&apos;s own model, and take them from study to silicon.
            </p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Ben Blaine</h2>
          <div className="doc__body">
            <div className="doc__person">
              <Image
                src="/images/ben-blaine-headshot.png"
                alt="Ben Blaine"
                width={320}
                height={320}
                sizes="(max-width: 40rem) 100vw, 280px"
              />
              <div>
                <p>
                  Ben founded Aercrist. His work has followed one pattern: find the first customers for a hard new
                  technology, then build the system that takes it to scale.
                </p>
                <p>
                  At SnapScan he took the product from its first twenty or so merchants to 10,000 pay points. At
                  OfferZen he ran the Investec Programmable Banking beta, which onboarded more than 300 developers.
                </p>
                <p>
                  He then spent five years at Neurabuild turning university research into working products: a
                  space-surveillance sensor taken from prototype to live operations, and AI marking for reading tests
                  under a Gates Foundation grant. He lives in Cape Town.
                </p>
                <ul className="doc__links">
                  <li>
                    <a href="https://x.com/benblainex" className="link" target="_blank" rel="noopener noreferrer">
                      @benblainex
                    </a>
                  </li>
                  <li>
                    <a href="https://github.com/benblaine" className="link" target="_blank" rel="noopener noreferrer">
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a href="https://benblaine.org" className="link" target="_blank" rel="noopener noreferrer">
                      benblaine.org
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>The team</h2>
          <div className="doc__body">
            <p>
              A core-design team with decades of neuromorphic systems engineering, who have taped out neuromorphic AI
              cores, joins Aercrist full time with our first design partner.
            </p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>How we work</h2>
          <div className="doc__body">
            <p>Aercrist owns only what it builds. Our cores are designed from scratch for each partner.</p>
            <p>
              Each project starts with a conversation about what you run.{" "}
              <Link href="/#interest" className="link">
                Tell us what you run
              </Link>{" "}
              on the home page, or email Ben at{" "}
              <a href={MAILTO} className="link">
                ben@aercrist.com
              </a>
              .
            </p>
            <p>Please don&apos;t send confidential model weights or code before we have agreed how to handle them.</p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Key facts</h2>
          <div className="doc__body">
            <dl className="doc__facts">
              {FACTS.map((fact) => (
                <div key={fact.term}>
                  <dt>{fact.term}</dt>
                  <dd>
                    {fact.href ? (
                      <a href={fact.href} className="link">
                        {fact.detail}
                      </a>
                    ) : (
                      fact.detail
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
