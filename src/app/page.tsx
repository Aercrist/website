import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { DesignSpace } from "@/components/home/DesignSpace";
import { SiliconTwin } from "@/components/home/SiliconTwin";

/* The landing page, kept to one message: partner with us to build AI on low-power chips. A row of application
   chips under the hero shows where that applies, each linking to the page that covers it; the design space
   (src/components/home/DesignSpace.tsx) shows the idea in one move; the free Silicon Twin (SiliconTwin.tsx), with
   the ladder up to a partner build, is the one ask. Everything else lives one click away in the header
   (src/lib/site-map.ts): the three tracks, the open studies, how we build, the company. */

/* Where low-power AI chips apply, one chip each, linking to the section that covers it. */
const APPLICATIONS = [
  { label: "Robots & vehicles", href: "/sensing#sector-autonomy" },
  { label: "Machine health", href: "/sensing#sector-mining" },
  { label: "Pipelines & grid", href: "/sensing#sector-energy" },
  { label: "Ports & rail", href: "/sensing#sector-perimeters" },
  { label: "On-device AI", href: "/model-on-chip#scale" },
  { label: "Data centers", href: "/model-on-chip#scale" },
  { label: "Trading", href: "/deterministic-compute" },
];

const SITE_URL = "https://aercrist.com";
const TITLE = "Partner with us to build AI on low-power chips.";
const DESCRIPTION =
  "Bring your model. We co-design a custom chip around it and take it from a measured study to TSMC silicon, so it runs faster and cheaper per token on a fraction of a GPU's power.";

export const metadata: Metadata = {
  title: { absolute: "Aercrist | AI on low-power chips" },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Aercrist",
    legalName: "Aercrist, Inc.",
    url: SITE_URL,
    logo: `${SITE_URL}/press/logos/aercrist-lockup-black.png`,
    email: "partners@aercrist.com",
    description: DESCRIPTION,
    areaServed: ["United States", "European Union", "United Kingdom", "Singapore", "Australia"],
  };

  return (
    <PageFrame tone="paper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero hero--mast land-hero">
        <div className="container">
          <div className="cols hero__grid">
            <div className="hero__head">
              <p className="eyebrow">Custom AI silicon</p>
              <h1>{TITLE}</h1>
            </div>
            <div className="hero__side">
              <p className="lead">
                Bring your model. We design a chip around it, from a measured study to TSMC silicon, so it runs faster
                and cheaper per token on a fraction of the power.
              </p>
              <div className="hero__actions">
                <Link href="/contact?stage=study" className="btn btn--accent">
                  Partner with Us
                </Link>
                <a href="#silicon-twin" className="btn">
                  Get Your Free Silicon Twin
                </a>
              </div>
            </div>
          </div>
          <nav className="land-apps" aria-label="Applications">
            <p className="land-apps__head">Where it runs</p>
            <ul>
              {APPLICATIONS.map((app) => (
                <li key={app.label}>
                  <Link href={app.href} className="land-apps__chip">
                    {app.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section className="land-space" aria-label="The design space">
        <div className="container">
          <DesignSpace />
        </div>
      </section>

      <SiliconTwin />
    </PageFrame>
  );
}
