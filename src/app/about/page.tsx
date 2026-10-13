import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist designs brain-inspired neuromorphic chips for transformers and large language models. Ben Blaine founded the company. He was a founding member of SnapScan, OfferZen, MoneyBadger, and the Investec Programmable Banking community.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company name", detail: "Aercrist" },
  { term: "Type", detail: "Neuromorphic chip design" },
  { term: "Founded", detail: "2026" },
  { term: "Founder", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "Headquarters", detail: "Cape Town, South Africa" },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  {
    term: "Core offering",
    detail:
      "Brain-inspired neuromorphic chips for transformers and large language models. They use ten to a thousand times less power than conventional computers, and they protect the model in silicon.",
  },
  {
    term: "Services",
    detail:
      "Design services and design licences for AI labs. Chips for teams that run models, tuned for power, speed or context capacity.",
  },
  {
    term: "Pricing",
    detail: "Quoted on request, once we know the model and the balance you need.",
  },
  {
    term: "Contract terms",
    detail: "Agreed per project. Your model stays yours.",
  },
  { term: "Communication", detail: "Email Ben at ben@aercrist.com. He reads it." },
  { term: "Customers served", detail: "Not published." },
  { term: "Projects delivered", detail: "Not published." },
  {
    term: "Competitors",
    detail: "Conventional computers for AI, such as GPUs and other general-purpose accelerators.",
  },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

const FAQ = [
  {
    q: "What does Aercrist do?",
    a: "Aercrist designs brain-inspired neuromorphic chips for transformers and large language models. We offer design services and design licences to AI labs, and we sell chips to teams that run models.",
  },
  {
    q: "How does a chip protect a model?",
    a: "A design licence builds the model into the chip. The algorithm becomes circuitry, and silicon is very hard to reverse engineer, so the model is far harder to copy than weights or code.",
  },
  {
    q: "How much power do the chips save?",
    a: "Our chips use ten to a thousand times less power than conventional computers. Where a chip falls in that range depends on the model and on the balance you choose between power, speed and context capacity.",
  },
  {
    q: "What does tuning for power, speed or context capacity mean?",
    a: "The three compete for the same silicon. A chip tuned for power uses as little energy as possible for each token. A chip tuned for speed returns each answer as quickly as possible. A chip tuned for context capacity holds as much context as possible. You pick the balance, and we build the chip for it.",
  },
  {
    q: "Who owns the model?",
    a: "You do. The terms of each design service and design licence are agreed per project, and your model stays yours.",
  },
  {
    q: "How do we start?",
    a: "Register interest on the home page, or email Ben at ben@aercrist.com. Tell us what you run and what matters most. Please don't send confidential model weights or code.",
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
          "Aercrist designs brain-inspired neuromorphic chips for transformers and large language models. It offers design services and design licences to AI labs, and sells chips to teams that run models.",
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
        Aercrist designs brain-inspired neuromorphic chips for transformers and large language models.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-si-muted">
        We turn large language models into chips that are far more efficient than conventional
        computers, and harder to copy. AI labs work with us to design and license chips that protect
        their models in silicon. Teams that run models buy our chips, tuned for power, speed or
        context capacity.
      </p>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What Aercrist does</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">Design services</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We design a neuromorphic chip around your model, together with your team. We start
              from the model, agree what matters most, and carry the design down to the silicon.
              The outcome is a chip built for your model, rather than a model fitted to a chip
              that was built for something else.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Design licences</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We license chip designs to AI labs. The model is built into the chip, so the
              algorithm is protected in silicon. Silicon is very hard to reverse engineer, which
              makes the model far harder to copy than weights or code.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Chips</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We sell chips to teams that run transformers and large language models. Each chip
              can be tuned for power, speed or context capacity, to suit where it runs: in a data
              centre, on a device, or at the edge.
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
              A conventional computer moves data between memory and processor for every step of a
              model. Our chips keep memory next to the circuits that use it, and those circuits
              only work when there is something to compute. That is how they use ten to a
              thousand times less power.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">The model is protected in silicon</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Weights and code can be copied once they leave your hands. A model built into a chip
              is far harder to extract, because silicon is very hard to reverse engineer.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Co-designed from the model to the silicon</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Most models run on chips that were designed before the model existed. We design the
              model and the chip together, with your team, so each one fits the other.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">You choose the balance</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Power, speed and context capacity compete for the same silicon. More of one means
              less of the others. You pick the balance, and we build the chip for it.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Who Aercrist is for</h2>
        <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-si-muted">
          <li>An AI lab that wants its model in silicon, where it is far harder to copy.</li>
          <li>An AI lab that wants a chip designed around its next model.</li>
          <li>
            A team that runs transformers or large language models in a data centre, on a device
            or at the edge, and needs chips tuned for power, speed or context capacity.
          </li>
          <li>An investor in an AI company who wants that company&apos;s models protected in silicon.</li>
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">The team behind Aercrist</h2>
        <p className="mt-4 leading-relaxed text-si-muted">
          Our team has taped out three neuromorphic chips. Ben Blaine leads it. He starts every
          project and stays on it, so you work with him from the first reply.
        </p>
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
              <p>
                Ben founded Aercrist in 2026 to put large language models into silicon. He leads the
                company and is the first person you speak to.
              </p>
              <p>
                Before Aercrist, Ben was a founding member of{" "}
                <a href="https://www.snapscan.co.za" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                  SnapScan
                </a>
                ,{" "}
                <a href="https://www.offerzen.com" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                  OfferZen
                </a>
                ,{" "}
                <a href="https://www.moneybadger.co.za" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                  MoneyBadger
                </a>
                , and the{" "}
                <a
                  href="https://www.investec.com/en_za/banking/tech-professionals/programmable-banking.html"
                  className="text-si-accent hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Investec Programmable Banking
                </a>{" "}
                community.
              </p>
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
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">How Aercrist works</h2>
        <div className="mt-4 space-y-4 leading-relaxed text-si-muted">
          <p>
            You{" "}
            <Link href="/#interest" className="text-si-accent hover:underline">
              register interest
            </Link>{" "}
            on the home page, or email Ben at{" "}
            <a href={MAILTO} className="text-si-accent hover:underline">
              ben@aercrist.com
            </a>
            . He reads every message and is the person you work with from the first reply.
          </p>
          <p>
            A design project has three steps. First, we start from your model and agree what
            matters most: power, speed or context capacity. Second, we co-design the chip, from
            the model down to the silicon. Third, we complete the design and take it to tape-out.
            The model then ships as a chip, where it is far harder to copy.
          </p>
          <p>
            There is no self-serve signup. A project starts with a conversation about what you
            run. Please don&apos;t send confidential model weights or code before we have agreed
            how to handle them.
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
