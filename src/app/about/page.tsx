import type { Metadata } from "next";
import Image from "next/image";

const MAILTO = "mailto:info@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist grew out of Ben Blaine's work at Neurabuild. He was a founding member of SnapScan, OfferZen, MoneyBadger, and the Investec Programmable Banking community.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company name", detail: "Aercrist" },
  { term: "Type", detail: "Custom AI chip design" },
  { term: "Founded", detail: "2026, out of Ben Blaine's work at Neurabuild" },
  { term: "Founder", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "Headquarters", detail: "Cape Town, South Africa" },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  {
    term: "Core offering",
    detail:
      "A custom AI chip for hardware you already own. It makes one decision, next to the sensors, on a small battery, with no network. You own the design.",
  },
  {
    term: "Pricing",
    detail: "Quoted per project, after we know the machine, the decision, and the sensors.",
  },
  {
    term: "Contract terms",
    detail:
      "Agreed per project. You own the specification, the data from the prototype, and the chip design.",
  },
  {
    term: "Services",
    detail: "Define the job. Build a prototype board on your machine. Design the custom chip.",
  },
  { term: "Communication", detail: "Email Ben at info@aercrist.com. He reads it." },
  {
    term: "Notable clients",
    detail: "Named only when the customer asks us to name them.",
  },
  { term: "Customers served", detail: "Not published." },
  { term: "Projects delivered", detail: "Not published." },
  {
    term: "Competitors",
    detail:
      "General-purpose edge modules such as NVIDIA Jetson, Hailo, and Google Coral, and other catalogue AI chips.",
  },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

const FAQ = [
  {
    q: "What does Aercrist do?",
    a: "We design a custom AI chip for a machine you already own. The chip makes one decision, next to the sensors, on a small battery, with no network. You own the design.",
  },
  {
    q: "Why a custom chip instead of a Jetson, Hailo, or Coral?",
    a: "Those modules are built to run many kinds of model for many customers. That flexibility costs power, space, and money on every unit. A custom chip only contains what your one decision needs, which is how it reaches ten to a thousand times the efficiency of a general-purpose processor.",
  },
  {
    q: "Who owns the chip?",
    a: "You do. You own the specification, the data collected on the prototype board, and the finished design. A catalogue part stays on the vendor's roadmap. This one does not.",
  },
  {
    q: "Do you build the machine?",
    a: "You already have the machine. We design the chip that runs on it. The pictures on the site are ideas for where a chip like that could sit.",
  },
  {
    q: "How do we start?",
    a: "Email Ben at info@aercrist.com. Say what the machine is, what it has to decide, and which sensors it has. That is step 1.",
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
        email: "info@aercrist.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Cape Town",
          addressCountry: "ZA",
        },
        description:
          "Aercrist grew out of Ben Blaine's work at Neurabuild. It designs a custom AI chip for hardware you already own.",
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
        Aercrist is a custom AI chip company that designs one chip, for one decision, for teams who already ship the hardware.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-si-muted">
        Aercrist grew out of Neurabuild. Ben Blaine founded Neurabuild in 2022. Aercrist is the next
        step: the same founder, the experience from that work, and the network of researchers,
        engineers, and customers he built while doing it, now applied to a custom chip.
      </p>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What Aercrist does</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">Define the job</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              You tell us what the machine is, what it has to decide, and which sensors it already
              has. Together we write a short specification of the answer the chip must produce.
              The outcome is a job that is clear enough to build, before any silicon is designed.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Prototype board</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We put a working board on your real machine. It collects data and makes the decision
              on the device, inside the power and weight you have. You keep the data. We learn
              exactly what the chip must do, on your hardware, before the design is frozen.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Your custom chip</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We design the chip to that specification and have it made. It runs the one decision,
              next to the sensors, on a small battery, with no network. You own the chip, and you
              can make it in the volumes your machine already ships at.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What makes Aercrist different</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">One decision, not a general-purpose module</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              An NVIDIA Jetson, a Hailo accelerator, or a Google Coral is built to run many models
              for many customers. Aercrist designs a chip that only does your job. That is how the
              chip reaches ten to a thousand times the efficiency of a general-purpose processor,
              and why it can live on the battery you already have.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">You own the design</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              You own the specification, the prototype data, and the finished design. A catalogue
              chip stays on the vendor&apos;s roadmap. When they change it, your product changes
              with it. An Aercrist chip changes only when you decide to change it.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">It runs where the sensors are</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              The decision happens on the machine, with no network. A radio costs power, drops out,
              and sends data you may not want to send. The chip returns the answer, not the raw
              sensor stream.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">The board comes before the chip</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Step 2 puts a prototype on your machine and proves the decision with your data. The
              chip is designed after that, so the specification is settled on the hardware you
              ship, not on a slide.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Built for a machine you already make</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              We do not sell you a drone, a wearable, or a finished sensor product. You already
              make the machine. The chip is the part that lets that machine decide on its own, at
              the volume you already build.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Who uses Aercrist</h2>
        <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-si-muted">
          <li>A product team that already ships a machine and needs one decision made on it, offline, on a small battery.</li>
          <li>A defence, industrial, medical, or field programme whose platform cannot depend on a radio link back to base.</li>
          <li>A hardware company that wants to own its chip instead of shipping a catalogue module on every unit.</li>
          <li>An investor in a hardware company who wants that company to own the design.</li>
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">The team behind Aercrist</h2>
        <p className="mt-4 leading-relaxed text-si-muted">
          Ben Blaine founded Aercrist out of his work at Neurabuild. He starts every project and
          stays on it. The people who design the chip are drawn from the network he built there,
          and they join for that project. You work with Ben, and with them.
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
                Aercrist came from{" "}
                <a href="https://neurabuild.com" className="text-si-accent hover:underline" target="_blank" rel="noopener noreferrer">
                  Neurabuild
                </a>
                . Ben founded Neurabuild in 2022 and spent the years
                after that turning research into products, sitting with the people who understood
                the work, and building the relationships Aercrist now runs on. The chip company is
                that experience, and that network, pointed at silicon.
              </p>
              <p>
                Before Neurabuild, Ben was a founding member of{" "}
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
              <p>He grew up around the Helderberg, studied at Stellenbosch, and lives in Camps Bay.</p>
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
            You email Ben at{" "}
            <a href={MAILTO} className="text-si-accent hover:underline">
              info@aercrist.com
            </a>
            . He is the person who reads it and the person you work with from the first reply.
          </p>
          <p>
            The project has three steps. First, you define the job: the machine, the decision, and
            the sensors. Second, we put a prototype board on your machine and prove the decision
            with your data. Third, we design the chip to that specification and have it made. You
            own the design.
          </p>
          <p>
            There is no catalogue to order from and no self-serve signup. A project starts when
            the job is specific enough to write down.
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
