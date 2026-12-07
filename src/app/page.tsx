import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { TokenEnergy } from "@/components/home/TokenEnergy";

/* The landing page, kept to one message: partner with us to build AI on low-power chips. One sourced comparison
   (src/components/home/TokenEnergy.tsx, from the open Ternary Bonsai study) proves it; everything else lives one
   click away in the header (src/lib/site-map.ts): the three tracks, the open studies, how we build, the company. */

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
                <Link href="/model-on-chip/studies" className="btn">
                  See the Proof
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="land-space" aria-label="Energy per token, weights in HBM against weights on chip">
        <div className="container">
          <TokenEnergy />
        </div>
      </section>

      <section className="section land-close" aria-labelledby="land-close-head">
        <div className="container cols head-split">
          <h2 id="land-close-head" className="section__head">
            Study first. Prototype next. Your silicon at the end.
          </h2>
          <div>
            <p className="lead">
              Every partnership starts with a technical study on your own model, with measured power, latency and cost
              in about three months.
            </p>
            <div className="hero__actions">
              <Link href="/contact?stage=study" className="btn btn--accent">
                Start a Technical Study
              </Link>
              <Link href="/approach" className="btn">
                How We Build
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
