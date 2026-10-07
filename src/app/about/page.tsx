import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BEN_EMAIL, INFO_EMAIL, mailBen } from "@/lib/silicon/contact";
import { ABOUT_FAQ } from "@/lib/silicon/faq";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aercrist is a custom AI chip company. It designs the neural network and the chip together, starting with drones and acoustic gas-leak detection. It grew out of Neurabuild, which Ben Blaine founded in 2022.",
  alternates: { canonical: "https://aercrist.com/about" },
};

const FACTS: { term: string; detail: string; href?: string }[] = [
  { term: "Company name", detail: "Aercrist" },
  { term: "Type", detail: "Custom AI chip design" },
  { term: "First markets", detail: "Drones and other aircraft; acoustic gas-leak detection" },
  { term: "Founded", detail: "2026, out of Ben Blaine's work at Neurabuild" },
  { term: "Founder", detail: "Ben Blaine", href: "https://x.com/benblainex" },
  { term: "Website", detail: "aercrist.com", href: "https://aercrist.com" },
  {
    term: "Core offering",
    detail:
      "A neural network and a custom chip designed together, so a device can run its AI on board with less power and weight than a general-purpose module.",
  },
  {
    term: "Efficiency",
    detail:
      "10–1,000× the energy efficiency of a general-purpose processor running the same model, depending on the workload.",
  },
  {
    term: "How a project runs",
    detail: "A Phase 1 study and demo, a prototype on your hardware, then a custom chip made at a commercial foundry.",
  },
  {
    term: "Pricing",
    detail: "Phase 1 is a fixed fee. Each later phase is quoted as the one before it ends.",
  },
  {
    term: "Contract terms",
    detail:
      "Agreed per project. You own your models, mission software, data and integration design, and receive a license to use the chip design.",
  },
  { term: "Contact", detail: `Ben Blaine, ${BEN_EMAIL}`, href: mailBen() },
  {
    term: "Competitors",
    detail:
      "General-purpose edge AI modules such as NVIDIA Jetson, Hailo and Google Coral, and other catalog AI chips.",
  },
  { term: "Social", detail: "@benblainex", href: "https://x.com/benblainex" },
];

const DIFFERENT = [
  {
    title: "The network and the chip are designed together",
    body: "Most of the efficiency comes from cutting the neural network down to what the job needs, then building the chip to run exactly that network. A general-purpose module has to run any customer's model, so it can't be shaped to yours. That is how a custom chip reaches 10 to 1,000 times the efficiency of a general-purpose processor.",
  },
  {
    title: "The AI runs where the sensors are",
    body: "Processing on the device means it doesn't depend on a network connection, which costs power, drops out, and on a drone can give away its position. It sends home what it found rather than the raw sensor stream.",
  },
  {
    title: "You test a prototype before any chip is made",
    body: "The prototype phase runs the optimized network on your hardware in real conditions, so the chip's specification is settled on the product you ship.",
  },
  {
    title: "The chip stays reprogrammable",
    body: "Models can be retrained and reloaded after the chip is made, and the same chip can run a different network for a different task.",
  },
];

const WHO = [
  "Hardware companies whose products need AI on a small battery: drones, sensors, wearables, robots and spacecraft.",
  "Pipeline, midstream, LNG and upstream operators who want drones that find and locate gas leaks in flight.",
  "Defense programs whose platforms can't depend on a radio link back to base.",
  "Investors in hardware companies looking for an advantage that can't be bought off the shelf.",
];

const linkClass = "text-si-accent hover:underline";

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
        email: INFO_EMAIL,
        description:
          "Aercrist is a custom AI chip company. It designs the neural network and the chip together, starting with drones and acoustic gas-leak detection. It grew out of Ben Blaine's work at Neurabuild.",
      },
      {
        "@type": "FAQPage",
        mainEntity: ABOUT_FAQ.map((item) => ({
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
        Aercrist is a custom AI chip company.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-si-muted">
        We design the neural network and the chip together, so a model runs 10 to 1,000 times more
        efficiently than on a general-purpose processor, depending on the workload. That lets a device
        run its AI next to its sensors, on a small battery and without the cloud, or replace a GPU in a
        product built by the thousand. Our first markets are drones and other aircraft, and acoustic
        gas-leak detection. Aercrist grew out of Neurabuild, the company Ben Blaine founded in 2022 to
        turn research into products.
      </p>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Markets</h2>
        <div className="mt-8 space-y-8">
          <div>
            <h3 className="text-lg font-medium text-si-fg">Drones and other aircraft</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              Our first market, because every watt and gram the AI saves goes back into flight time and
              payload. Drone and airframe makers use the chip to run detection, navigation and sensor
              processing on board, so the aircraft keeps working when the link drops.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Acoustic gas-leak detection</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              A drone that hears a gas leak and pinpoints it in flight, for pipeline, midstream, LNG and
              upstream operators.{" "}
              <Link href="/leak-detection" className={linkClass}>
                How leak detection works
              </Link>
              .
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-si-fg">Other applications</h3>
            <p className="mt-2 leading-relaxed text-si-muted">
              The same chips fit anything that has to run AI on very little power, far from a network:
              field sensors, wearables and health devices, industrial monitoring, robotics and space.{" "}
              <Link href="/applications" className={linkClass}>
                See all applications
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">What makes Aercrist different</h2>
        <div className="mt-8 space-y-8">
          {DIFFERENT.map((item) => (
            <div key={item.title}>
              <h3 className="text-lg font-medium text-si-fg">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-si-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">Who works with Aercrist</h2>
        <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-si-muted">
          {WHO.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-medium tracking-tight text-si-fg">The team</h2>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
          <Image
            src="/images/ben-blaine-headshot.png"
            alt="Ben Blaine"
            width={320}
            height={320}
            className="aspect-square w-28 shrink-0 object-cover"
          />
          <div>
            <h3 className="text-lg font-medium text-si-fg">Ben Blaine, founder</h3>
            <div className="mt-2 space-y-3 leading-relaxed text-si-muted">
              <p>
                Ben founded Aercrist out of his work at{" "}
                <a href="https://neurabuild.com" className={linkClass} target="_blank" rel="noopener noreferrer">
                  Neurabuild
                </a>
                , which he started in 2022 to turn research into products. He runs Aercrist and is the
                contact for every project, from the first email to delivery.
              </p>
              <p>
                Before Neurabuild, Ben was a founding member of{" "}
                <a href="https://www.snapscan.co.za" className={linkClass} target="_blank" rel="noopener noreferrer">
                  SnapScan
                </a>
                ,{" "}
                <a href="https://www.offerzen.com" className={linkClass} target="_blank" rel="noopener noreferrer">
                  OfferZen
                </a>
                ,{" "}
                <a href="https://www.moneybadger.co.za" className={linkClass} target="_blank" rel="noopener noreferrer">
                  MoneyBadger
                </a>{" "}
                and the{" "}
                <a
                  href="https://www.investec.com/en_za/banking/tech-professionals/programmable-banking.html"
                  className={linkClass}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Investec Programmable Banking
                </a>{" "}
                community.
              </p>
            </div>
            <p className="mt-3 text-sm">
              <a href="https://x.com/benblainex" className={linkClass} target="_blank" rel="noopener noreferrer">
                @benblainex
              </a>
              <span className="text-si-muted"> · </span>
              <a href="https://github.com/benblaine" className={linkClass} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <span className="text-si-muted"> · </span>
              <a href="https://benblaine.org" className={linkClass} target="_blank" rel="noopener noreferrer">
                benblaine.org
              </a>
            </p>
          </div>
        </div>
        <div className="mt-10">
          <h3 className="text-lg font-medium text-si-fg">The chip design team</h3>
          <p className="mt-2 leading-relaxed text-si-muted">
            The chips are designed by specialist engineers in low-power AI hardware, who design the
            neural network and the chip together. They work on each project under contract to Aercrist,
            so you contract with one company. We introduce the team, and their results, in the{" "}
            <a href={mailBen("Aercrist: technical briefing")} className={linkClass}>
              technical briefing
            </a>
            .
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
                  <a href={fact.href} className={linkClass}>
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
          {ABOUT_FAQ.map((item) => (
            <div key={item.id}>
              <h3 className="text-lg font-medium text-si-fg">{item.q}</h3>
              <p className="mt-2 leading-relaxed text-si-muted">{item.a}</p>
              {item.source ? (
                <p className="mt-2 text-sm text-si-muted">
                  Source:{" "}
                  <a href={item.source.href} className={linkClass} target="_blank" rel="noopener noreferrer">
                    {item.source.label}
                  </a>
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
