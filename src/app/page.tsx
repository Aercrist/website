import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const SITE_URL = "https://aercrist.com";
const TITLE = "Always-on sensing, on almost no power.";
const DESCRIPTION =
  "Aercrist builds tiny, intelligent sensing chips that listen, watch and feel all day and night, and only speak up when something matters.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Aercrist` },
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
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const STEPS = [
  {
    term: "Sense",
    detail: "Listen, watch and feel, including sound, vision, heat and radio, right where it happens.",
  },
  {
    term: "Understand",
    detail: "Make sense of it on the chip, and only speak up when something matters.",
  },
  {
    term: "Act",
    detail: "Send an alert to a phone, dashboard or notification system, or feed a system that responds.",
  },
];

const INDUSTRIES = [
  "Medical",
  "In-store security",
  "Airport security",
  "Mining",
  "Construction",
  "Oil, gas and petrochemical leak detection",
  "Water utilities and pipe monitoring",
  "Agriculture",
  "Manufacturing machinery health",
  "Railway track monitoring",
  "Smart buildings and facilities management",
  "Environmental and wildfire monitoring",
  "Ports and shipping container monitoring",
];

export default function Page() {
  return (
    <>
      <section className="hero band-night hero--mast">
        <div className="container">
          <SiteHeader current="Sensing" />
          <div className="cols hero__grid">
            <h1>{TITLE}</h1>
            <div className="hero__side">
              <p className="lead">{DESCRIPTION}</p>
              <div className="hero__actions">
                <Link href="/contact" className="btn btn--accent">
                  Tell us what you need to sense
                </Link>
                <Link href="/model-on-chip" className="btn">
                  Model on Chip →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="what-it-does">
        <div className="container cols head-split">
          <h2 id="what-it-does" className="section__head">
            What it does
          </h2>
          <p className="lead">
            Our chips sense any input, including sound, vision, heat and radio, and make sense of it right where it
            happens. They run for months on a small battery or solar panel, so they can go almost anywhere without
            cabling.
          </p>
        </div>
      </section>

      <section className="section band-well" aria-labelledby="how-it-fits">
        <div className="container cols head-split">
          <h2 id="how-it-fits" className="section__head">
            How it fits
          </h2>
          <p className="lead">
            Each node sends an alert straight to your phone, dashboard or notification system. It can also feed a
            larger system that responds automatically, like shutting a valve, stopping a machine or sending a crew.
          </p>
        </div>
      </section>

      <section className="section band-night" aria-labelledby="sense-understand-act">
        <div className="container cols how">
          <div className="how__head">
            <h2 id="sense-understand-act" className="section__head">
              Sense, understand, act.
            </h2>
          </div>
          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.term}>
                <span className="steps__number" aria-hidden>
                  {index + 1}
                </span>
                <h3>{step.term}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="industries" className="section" aria-labelledby="industries-heading">
        <div className="container">
          <h2 id="industries-heading" className="section__head">
            Industries
          </h2>
          <ul className="industries">
            {INDUSTRIES.map((name) => (
              <li key={name}>
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-night" aria-labelledby="close-line">
        <div className="container">
          <h2 id="close-line" className="close-line">
            If something needs watching all the time, we can make it cheap enough to watch.
          </h2>
          <div className="hero__actions">
            <Link href="/contact" className="btn btn--accent">
              Tell us what you need to sense
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
