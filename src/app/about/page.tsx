import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist designs brain-inspired chips that carry an AI lab's model, with no weights file to hand over, as a single run or a production line that ships a new core every three months. Ben Blaine founded the company.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company name", detail: "Aercrist" },
  { term: "Type", detail: "Neuromorphic core design" },
  { term: "Founded", detail: "2026" },
  { term: "Founder", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "Headquarters", detail: "Cape Town, South Africa" },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  { term: "Main offering", detail: "Neuromorphic cores for transformers and large language models" },
  { term: "Who it is for", detail: "AI labs and AI software vendors that want to ship their model as a chip" },
  { term: "Services", detail: "Design services, design licences and cores" },
  { term: "Design options", detail: "A single run, or a core production line that ships a new core every three months" },
  { term: "Pricing", detail: "Quoted on request" },
  { term: "Contract terms", detail: "Agreed per project" },
  { term: "Contact", detail: "ben@aercrist.com", href: MAILTO },
  { term: "Competitors", detail: "GPUs and other general-purpose accelerators" },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

const FAQ = [
  {
    q: "Who do you work with?",
    a: "Mostly AI labs and AI software vendors that want to ship their model as a chip. We also sell cores to teams that run models, and talk with the investors behind them.",
  },
  {
    q: "How much less power do your cores use?",
    a: "It depends on the model and the balance you choose. We publish the measured energy per token for every core, with the model, its precision, the batch size and the power counted.",
  },
  {
    q: "What does tuning mean?",
    a: "A core tuned for power uses as little energy as possible for each token. A core tuned for speed returns each answer as quickly as possible. A core tuned for context capacity holds as much context as possible.",
  },
  {
    q: "What is a core production line?",
    a: "A production line that designs and ships a new core every three months. Building a core takes longer than that, so we overlap the work: while one core ships, the next ones are already under way. Each core is built for your latest model, and improves on the last.",
  },
  {
    q: "Do we have to commit to a production line?",
    a: "No. A single run takes one core from your model to silicon.",
  },
  {
    q: "What if the model changes?",
    a: "With a core production line, the next core is built for the new model, and it ships within months. Within each core, we decide together which parts of the model are set in silicon and which stay open to change.",
  },
  {
    q: "Who owns the model?",
    a: "You do. We design the core, and the model stays yours.",
  },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Aercrist",
        url: "https://aercrist.com",
        foundingDate: "2026",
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
          "Aercrist designs brain-inspired neuromorphic cores that carry an AI model, built into the silicon so there is no weights file to copy. It designs cores for AI labs and AI software vendors as a single run or as a production line that ships a new core every three months, licenses core designs, and sells cores to teams that run models.",
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero band-night">
        <div className="container cols hero__grid">
          <h1>Aercrist designs neuromorphic cores.</h1>
          <div className="hero__side">
            <p className="lead">Each core carries one AI model, with no weights file to copy.</p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>What Aercrist does</h2>
          <div className="doc__body">
            <div className="doc__item">
              <h3>Design services</h3>
              <p>
                Most models run on hardware designed before the model existed. We design the core and the model
                together, with your team, in one of two ways.
              </p>
              <ul className="doc__list">
                <li>
                  <b>Single run.</b> One core, designed around your next model and taken to tape-out.
                </li>
                <li>
                  <b>Core production line.</b> A new core every three months. We overlap the work, so while one
                  core ships, the next ones are already under way. Each core is built for your latest model, and
                  improves on the last.
                </li>
              </ul>
            </div>
            <div className="doc__item">
              <h3>Design licences</h3>
              <p>We license core designs that carry your model, so you can ship it as silicon.</p>
            </div>
            <div className="doc__item">
              <h3>Cores</h3>
              <p>
                We sell cores that run transformers and large language models, in a data centre, on a device or at
                the edge.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>What makes Aercrist different</h2>
          <div className="doc__body">
            <div className="doc__item">
              <h3>Brain-inspired, not general-purpose</h3>
              <p>
                A conventional computer moves data between memory and processor at every step of a model. Our cores
                keep memory next to the circuits that use it, and those circuits work only when there is something to
                compute. How much power that saves depends on the model and the balance you choose, so we publish the
                measured energy per token for every core.
              </p>
            </div>
            <div className="doc__item">
              <h3>No weights file to copy</h3>
              <p>
                Weights and code can be copied once they leave your hands. Built into a core, the model has no file to
                lift, which raises the cost of copying it.
              </p>
            </div>
            <div className="doc__item">
              <h3>A new core every three months</h3>
              <p>
                Most chips are designed once and fixed for years, while models change every few months. Our production
                line ships a new core every three months, so your silicon keeps pace with your models.
              </p>
            </div>
            <div className="doc__item">
              <h3>You choose the balance</h3>
              <p>
                Power, speed and context capacity compete for the same silicon. You pick the balance, and we build the
                core for it. With a production line, you can shift it with each new core.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Who leads Aercrist</h2>
          <div className="doc__body">
            <p>You work with Ben Blaine from the first reply.</p>
            <div className="doc__person">
              <Image src="/images/ben-blaine-headshot.png" alt="Ben Blaine" width={320} height={320} sizes="(max-width: 40rem) 100vw, 280px" />
              <div>
                <h3>Ben Blaine</h3>
                <p>Ben founded Aercrist in 2026 to put large language models into silicon.</p>
                <p>He grew up around the Helderberg and lives in Camps Bay.</p>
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
          <h2>How to start</h2>
          <div className="doc__body">
            <p>
              <Link href="/#interest" className="link">
                Register interest
              </Link>{" "}
              on the home page, or email Ben at{" "}
              <a href={MAILTO} className="link">
                ben@aercrist.com
              </a>
              .
            </p>
            <p>There is no self-serve signup. Each project starts with a conversation about what you run.</p>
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

      <section className="doc__section">
        <div className="container cols">
          <h2>Frequently asked questions</h2>
          <div className="doc__body">
            {FAQ.map((item) => (
              <div key={item.q} className="doc__item">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
