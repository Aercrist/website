import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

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

export default function ContactPage() {
  return (
    <>
      <section className="hero band-night hero--mast">
        <div className="container">
          <SiteHeader current="Contact" />
          <div className="cols hero__grid">
            <h1>Contact.</h1>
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
      <SiteFooter />
    </>
  );
}
