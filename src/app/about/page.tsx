import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";

const MAILTO = "mailto:partners@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Custom silicon and deterministic edge systems: always-on sensing and autonomy, model-on-chip inference cores, and ultra-low-latency compute.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company", detail: "Aercrist, Inc., Delaware" },
  { term: "Based in", detail: "Cape Town, South Africa" },
  { term: "Team", detail: "Neuromorphic, mixed-signal and custom-silicon architects, with 130 nm and 65 nm tape-outs" },
  { term: "CEO", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "What we do", detail: "Custom silicon and deterministic edge systems: always-on sensing and autonomy, model-on-chip inference cores, and ultra-low-latency compute." },
  { term: "Partners in", detail: "United States, Europe and the UK, Singapore and Asia-Pacific, Australia" },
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
    description: "Custom silicon and deterministic edge systems: always-on sensing and autonomy, model-on-chip inference cores, and ultra-low-latency compute.",
  };

  return (
    <PageFrame tone="night">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero band-night hero--mast">
        <div className="container">
          <div className="cols hero__grid">
          <h1>About Aercrist.</h1>
          <div className="hero__side">
            <p className="lead">
              We design clean-sheet silicon and edge systems around one workload at a time: milliwatt
              sensor-processors, inference cores shaped to a model, and deterministic datapaths for microsecond
              execution, from physics to TSMC tape-out.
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
              Aercrist is a team of veteran neuromorphic, mixed-signal and custom-silicon architects. Between us we
              have taken multiple event-driven and state-space AI processors through foundry tape-out, including
              130 nm and 65 nm silicon, and into real-world field deployment. We build every chip and system from a
              clean sheet for one partner, and it is owned cleanly under that commercial engagement.
            </p>
            <div className="doc__roles">
              <div className="doc__item">
                <h3>Architecture</h3>
                <p>
                  Shapes each design around the partner&apos;s workload: its dataflow, its precision, and state placed
                  in SRAM beside the logic that uses it.
                </p>
              </div>
              <div className="doc__item">
                <h3>Neuromorphic and event-driven systems</h3>
                <p>
                  Event-driven sensing and state-space processing that spends power only when the input changes,
                  proven in multi-modal systems running in the field.
                </p>
              </div>
              <div className="doc__item">
                <h3>RTL to GDSII</h3>
                <p>
                  Full-stack silicon: RTL, verification, FPGA prototyping, physical design and foundry tape-out, with
                  working 130 nm and 65 nm chips behind it.
                </p>
              </div>
              <div className="doc__item">
                <h3>Partners and scale</h3>
                <p>
                  Finds the first customers for hard new technology and builds the company that takes it to scale,
                  with partners across the US, Europe, Asia-Pacific and Australia. Led by Ben Blaine, CEO.
                </p>
              </div>
            </div>
            <p className="doc__note">Full team bios are shared with build partners under NDA.</p>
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
            <p>
              Every design is clean-sheet and built for one partner. A build runs in three stages: a paid
              three-month architecture study with measured numbers, clean-sheet engineering proven on an FPGA or in
              the field, then TSMC tape-out and production. A compressed program, with a larger team working in
              parallel, reaches tape-out in as little as four months; the standard path runs 12 to 24 months.
            </p>
            <p>
              Each project starts with a conversation about the workload: what you need to sense, the model you run,
              or the path you need to make deterministic.{" "}
              <Link href="/contact" className="link">
                Scope a build
              </Link>{" "}
              or write to partners@aercrist.com.
            </p>
            <p>Model weights, sensor data, strategies and code are exchanged only under NDA.</p>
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
    </PageFrame>
  );
}
