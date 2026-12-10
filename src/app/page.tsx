import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { DesignSpace } from "@/components/home/DesignSpace";
import { SiliconTwin } from "@/components/home/SiliconTwin";
import { CONTACT_EMAIL, INVESTOR_CTA } from "@/lib/site-map";

/* The landing page, kept to one message: partner with us to build AI on low-power chips. A row of application
   chips under the hero shows where that applies, each linking to the page that covers it; the design space
   (src/components/home/DesignSpace.tsx) shows the idea in one move; the free Silicon Twin (SiliconTwin.tsx), with
   the ladder up to a partner build, is the one ask; the FAQ after it answers what a partner asks first. Everything else lives one click away in the header
   (src/lib/site-map.ts): the three tracks, the open studies, how we build, the company. */

/* The questions a partner asks first, answered with the figures the rest of the site uses (/approach#build for the
   stages and the standard timeline). Speed leads: the fastest tape-out (about four months on a compressed, fully
   staffed program, the founders' estimate) comes before the standard path. Native <details>, one open at a time,
   so the answers are in the page without script. */
const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "Where does a partnership start?",
    a: "With a paid three-month study on your real workload: your model weights or your recorded sensor streams, under NDA. You get cycle-accurate simulation, RTL and layout proof, and measured power, latency and cost numbers before you commit to hardware.",
  },
  {
    q: "What's the fastest we can get to silicon?",
    a: "As little as four months to tape-out. On a compressed program we run a larger team, with model work, FPGA verification and physical design in parallel rather than one after another. Speed is a budget decision: each month taken out of the schedule costs more than the one before, so we set the pace and the budget with you at the start.",
  },
  {
    q: "And on the standard path?",
    a: "About a year of design: model and software work runs alongside FPGA verification, and physical design takes the last six months. The foundry run then brings the chips back, so a standard program has silicon in your hands in 12 to 24 months. Each stage ends in something you own: the measured numbers, the verified RTL and prototype, then GDSII and silicon.",
  },
  {
    q: "What's the difference between a Silicon Twin and a partner build?",
    a: "The Silicon Twin is free and made in software: our design-space engine shapes a simulated core to your model from a link or config, with its energy per token, speed and die area. A partner build is our chip team working with your weights and data under NDA, through measured numbers, RTL and an FPGA prototype to TSMC silicon you own.",
  },
  {
    q: "Which models and workloads do you build for?",
    a: "State-space, hybrid-transformer, ternary and low-bit, and mixture-of-experts models; always-on multi-modal sensing and edge autonomy at 10 to 150 mW; and deterministic, ultra-low-latency paths for trading and inline signal filtering.",
  },
  {
    q: "Can we start on hardware that exists today?",
    a: "Yes. Edge systems can run first on off-the-shelf edge hardware, an FPGA or your own module, and the same models move to custom silicon when volume and the power budget call for it.",
  },
  {
    q: "Where does our data go?",
    a: "Your weights and data stay under NDA through every stage of a partner build. On a fielded sensing node, raw audio and video stay on the device and only compact events leave the site.",
  },
  {
    q: "How do investors get in touch?",
    a: (
      <>
        <Link className="link" href={INVESTOR_CTA.href}>
          Request the investor deck
        </Link>{" "}
        from the contact page, and the founding team will walk you through it.
      </>
    ),
  },
];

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
    email: CONTACT_EMAIL,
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

      <section id="faq" className="section" aria-labelledby="faq-head">
        <div className="container cols land-faq">
          <div className="land-faq__head">
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-head" className="section__head">
              What partners ask first.
            </h2>
            <p className="lead">
              Something else? Write to{" "}
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              , or{" "}
              <Link className="link" href={INVESTOR_CTA.href}>
                request the investor deck
              </Link>
              .
            </p>
          </div>
          <div className="land-faq__list">
            {FAQS.map((item, i) => (
              <details key={item.q} name="land-faq" open={i === 0}>
                <summary>
                  {item.q}
                  <span className="land-faq__icon" aria-hidden />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
