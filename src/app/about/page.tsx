import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist designs brain-inspired neuromorphic cores for transformers and large language models, as a single run or a design pipeline that delivers a new core every three months. Ben Blaine founded the company.",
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
  { term: "Services", detail: "Design services, design licences and cores" },
  { term: "Design options", detail: "A single run, or a core design pipeline that delivers a new core every three months" },
  { term: "Pricing", detail: "Quoted on request" },
  { term: "Contract terms", detail: "Agreed per project" },
  { term: "Contact", detail: "ben@aercrist.com", href: MAILTO },
  { term: "Competitors", detail: "GPUs and other general-purpose accelerators" },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

const FAQ = [
  {
    q: "Who do you work with?",
    a: "We work with AI labs, with teams that run models, and with the investors behind them.",
  },
  {
    q: "What does tuning mean?",
    a: "A core tuned for power uses as little energy as possible for each token. A core tuned for speed returns each answer as quickly as possible. A core tuned for context capacity holds as much context as possible.",
  },
  {
    q: "What is a core design pipeline?",
    a: "A design pipeline that delivers a new core every three months. Building a core takes longer than that, so we overlap the work: while one core ships, the next ones are already under way. Each core is built for your latest model, and improves on the last.",
  },
  {
    q: "Do we have to commit to a design pipeline?",
    a: "No. A single run takes one core from your model to silicon.",
  },
  {
    q: "What if the model changes?",
    a: "With a core design pipeline, the next core is built for the new model, and it ships within months. Within each core, we decide together which parts of the model are set in silicon and which stay open to change.",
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
          "Aercrist designs brain-inspired neuromorphic cores for transformers and large language models. It designs cores for AI labs as a single run or as a design pipeline that delivers a new core every three months, licenses core designs, and sells cores to teams that run models.",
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
    <article className="mx-auto w-full max-w-3xl px-5 pb-24 pt-28 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-si-accent">About</p>
      <h1 className="mt-4 text-4xl font-light tracking-[-0.03em] text-balance text-si-fg md:text-5xl">
        Aercrist designs neuromorphic cores.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-si-muted">
        They are designed to run large language models on 10–1000x less power, and to make them hard to
        copy. You can have one core designed, or a design pipeline that delivers a new core every three
        months, built for your latest model.
      </p>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What Aercrist does</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">Design services</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Most models run on hardware designed before the model existed. We design the core and
              the model together, with your team, in one of two ways.
            </p>
            <ul className="mt-3 space-y-2 leading-relaxed text-si-muted">
              <li>
                <span className="font-medium text-si-fg">Single run.</span> One core, designed around
                your next model and taken to tape-out.
              </li>
              <li>
                <span className="font-medium text-si-fg">Core design pipeline.</span> A new core every
                three months. We overlap the work, so while one core ships, the next ones are already
                under way. Each core is built for your latest model, and improves on the last.
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Design licences</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We license core designs that carry your model, so you can ship it as silicon.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Cores</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We sell cores that run transformers and large language models, in a data centre, on a
              device or at the edge.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What makes Aercrist different</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">Brain-inspired, not general-purpose</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              A conventional computer moves data between memory and processor at every step of a
              model. Our cores keep memory next to the circuits that use it, and those circuits work
              only when there is something to compute. How much power that saves depends on the model
              and the balance you choose.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Protected in silicon</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Weights and code can be copied once they leave your hands. Built into a core, the model
              becomes circuitry, and silicon is very hard to reverse engineer.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">A new core every three months</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Most AI hardware is designed once and fixed for years, while models change every few months.
              Our design pipeline delivers a new core every three months, so your silicon keeps pace with your
              models.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">You choose the balance</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Power, speed and context capacity compete for the same silicon. You pick the balance,
              and we build the core for it. With a design pipeline, you can shift it with each new core.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Who leads Aercrist</h2>
        <p className="mt-4 leading-relaxed text-si-muted">You work with Ben Blaine from the first reply.</p>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
          <Image
            src="/images/ben-blaine-headshot.png"
            alt="Ben Blaine"
            width={320}
            height={320}
            className="aspect-square w-28 shrink-0 object-cover"
          />
          <div>
            <h3 className="text-lg font-medium text-si-fg">Ben Blaine</h3>
            <div className="mt-2 space-y-3 leading-relaxed text-si-muted">
              <p>Ben founded Aercrist in 2026 to put large language models into silicon.</p>
              <p>He grew up around the Helderberg and lives in Camps Bay.</p>
            </div>
            <p className="mt-3 text-sm">
              <a href="https://x.com/benblainex" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                @benblainex
              </a>
              <span className="text-si-muted"> · </span>
              <a href="https://github.com/benblaine" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <span className="text-si-muted"> · </span>
              <a href="https://benblaine.org" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                benblaine.org
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">How to start</h2>
        <div className="mt-4 space-y-4 leading-relaxed text-si-muted">
          <p>
            <Link href="/#interest" className="text-si-accent hover:underline">
              Register interest
            </Link>{" "}
            on the home page, or email Ben at{" "}
            <a href={MAILTO} className="text-si-accent hover:underline">
              ben@aercrist.com
            </a>
            .
          </p>
          <p>
            There is no self-serve signup. Each project starts with a conversation about what you
            run.
          </p>
          <p>
            Please don&apos;t send confidential model weights or code before we have agreed how to
            handle them.
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Key facts</h2>
        <dl className="mt-6 border border-si-line">
          {FACTS.map((fact) => (
            <div
              key={fact.term}
              className="grid grid-cols-1 border-b border-si-line last:border-b-0 sm:grid-cols-[13rem_1fr]"
            >
              <dt className="px-4 pt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-si-accent sm:py-3">
                {fact.term}
              </dt>
              <dd className="px-4 pb-3 text-si-fg sm:py-3">
                {fact.href ? (
                  <a href={fact.href} className="text-si-accent hover:underline">
                    {fact.detail}
                  </a>
                ) : (
                  fact.detail
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Frequently asked questions</h2>
        <div className="mt-8 space-y-8">
          {FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-medium text-si-fg">{item.q}</h3>
              <p className="mt-2 leading-relaxed text-si-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
