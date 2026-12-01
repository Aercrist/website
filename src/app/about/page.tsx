import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const MAILTO = "mailto:partners@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Always-on sensing chips and systems, and custom chips for AI models.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company", detail: "Aercrist, Inc., Delaware" },
  { term: "Based in", detail: "Cape Town, South Africa" },
  { term: "Team", detail: "Neuromorphic core designers, with tape-outs behind them" },
  { term: "CEO", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "What we do", detail: "Always-on sensing chips and systems, and custom chips for AI models." },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  { term: "Contact", detail: "partners@aercrist.com", href: MAILTO },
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
      jobTitle: "CEO",
      sameAs: ["https://x.com/benblainex", "https://github.com/benblaine", "https://benblaine.org"],
    },
    email: "partners@aercrist.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cape Town",
      addressCountry: "ZA",
    },
    description: "Always-on sensing chips and systems, and custom chips for AI models.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero band-night hero--mast">
        <div className="container">
          <SiteHeader current="About" />
          <div className="cols hero__grid">
          <h1>About Aercrist.</h1>
          <div className="hero__side">
            <p className="lead">
              We are neuromorphic hardware engineers and company builders. We design AI cores around a company&apos;s
              own model, and take them from study to silicon.
            </p>
          </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>The team</h2>
          <div className="doc__body">
            <p>
              Behind Aercrist is a core-design team with decades of neuromorphic systems engineering. They have taken
              neuromorphic AI cores to tape-out before, and they join Aercrist full time with our first design partner.
            </p>
            <div className="doc__roles">
              <div className="doc__item">
                <h3>Core architecture</h3>
                <p>
                  Shapes each core around the partner&apos;s model: its dataflow, its precision, and memory placed
                  next to the circuits that use it.
                </p>
              </div>
              <div className="doc__item">
                <h3>Neuromorphic systems</h3>
                <p>
                  Decades of brain-inspired, event-driven computing, carried from research into systems that run in
                  the field.
                </p>
              </div>
              <div className="doc__item">
                <h3>Silicon and tape-out</h3>
                <p>
                  Engineers who have taken neuromorphic AI cores from design through verification to taped-out silicon.
                </p>
              </div>
              <div className="doc__item">
                <h3>Partners and scale</h3>
                <p>
                  Finds the first customers for hard new technology and builds the company that takes it to scale. Led
                  by Ben Blaine, CEO.
                </p>
              </div>
            </div>
            <p className="doc__note">Full team bios are shared with design partners under NDA.</p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Leadership</h2>
          <div className="doc__body">
            <div className="doc__person doc__person--compact">
              <Image
                src="/images/ben-blaine-headshot.png"
                alt="Ben Blaine"
                width={320}
                height={320}
                sizes="(max-width: 40rem) 100vw, 160px"
              />
              <div>
                <h3>Ben Blaine, CEO</h3>
                <p>
                  Ben&apos;s work has followed one pattern: find the first customers for a hard new technology, then
                  build the system that takes it to scale. At SnapScan he took the product from its first twenty or so
                  merchants to 10,000 pay points. He then spent five years at Neurabuild turning research into working
                  products, with over $1m in projects delivered. He lives in Cape Town.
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
          <h2>How we work</h2>
          <div className="doc__body">
            <p>Aercrist owns only what it builds. Our cores are designed from scratch for each partner.</p>
            <p>
              Each project starts with a conversation about what you run.{" "}
              <a href={MAILTO} className="link">
                Tell us what you run
              </a>{" "}
              at partners@aercrist.com.
            </p>
            <p>Model weights and code are exchanged only under NDA.</p>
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
      <SiteFooter />
    </>
  );
}
