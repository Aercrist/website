import type { Metadata } from "next";
import Image from "next/image";
import { CopyButton } from "@/components/CopyButton";
import { PageFrame } from "@/components/PageFrame";
import { ScopeIntake } from "@/components/ScopeIntake";

const CONTACT = "partners@aercrist.com";
const MAILTO = `mailto:${CONTACT}?subject=Aercrist`;
const URL = "https://aercrist.com/contact";
const DESCRIPTION = "partners@aercrist.com. Ben reads and replies to every message himself.";

export const metadata: Metadata = {
  title: "Contact",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: "Contact | Aercrist",
    description: DESCRIPTION,
    url: URL,
  },
};

const NEXT = [
  { term: "A reply from Ben", detail: "Questions about the workload, or a time to talk." },
  { term: "A first call", detail: "The workload, the constraint, and whether a study would answer it." },
  { term: "A scoped study", detail: "A three-month study proposal under NDA, scoped to the numbers it will produce." },
];

export default function ContactPage() {
  return (
    <PageFrame tone="night">
      <section className="hero band-night hero--mast">
        <div className="container">
          <div className="cols hero__grid">
            <h1>Scope a build.</h1>
            <div className="hero__side">
              <p className="lead">
                <a href={MAILTO} className="link">
                  {CONTACT}
                </a>
              </p>
              <p className="hero__body">Ben reads and replies to every message himself.</p>
              <p className="hero__body">
                <a href="https://x.com/benblainex" className="link" target="_blank" rel="noopener noreferrer">
                  X @benblainex
                </a>
              </p>
              <div className="hero__actions">
                <CopyButton text={CONTACT} label="email address" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="intake-head">
        <div className="container cols close">
          <div className="close__text">
            <p className="eyebrow">Structured scoping</p>
            <h2 id="intake-head" className="section__head">
              Tell us the workload.
            </h2>
            <p className="lead scope__lead">
              Commercial build partners and strategic investors across the US, Europe, Singapore and Australia. Pick
              what fits, add a few lines, and send it from your own email.
            </p>
            <dl className="scope__next">
              {NEXT.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
            <div className="founder">
              <Image src="/images/ben-blaine-headshot.png" alt="Ben Blaine" width={320} height={320} sizes="96px" />
              <div>
                <p className="founder__name">Ben Blaine</p>
                <p className="founder__role">CEO, Aercrist</p>
                <p className="founder__links">
                  <a href={MAILTO} className="link">
                    {CONTACT}
                  </a>
                  <a href="/about" className="link">
                    About Aercrist
                  </a>
                </p>
              </div>
            </div>
          </div>
          <div className="close__form">
            <ScopeIntake />
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
