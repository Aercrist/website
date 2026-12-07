import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { EdgeBudget } from "@/components/landing/EdgeBudget";
import { EdgeTelemetry } from "@/components/landing/EdgeTelemetry";
import { InvestorDeckLink } from "@/components/landing/InvestorDeckLink";
import { PilotIntake } from "@/components/landing/PilotIntake";
import { CONTACT_EMAIL } from "@/lib/site-map";

/* The landing page: raw sensor streams and your best operators' judgement, turned into real-time perception and
   closed-loop control that run at milliwatts on the device. Hero with the live telemetry card
   (src/components/landing/EdgeTelemetry.tsx) and the application chips; a sticky jump bar; capabilities; how it
   works; the commercial and IP model; the edge budget explorer (EdgeBudget.tsx); the FAQ; the pilot form
   (PilotIntake.tsx). Everything else on the site is one click away in the header (src/lib/site-map.ts). */

const SITE_URL = "https://aercrist.com";
const TITLE = "Real-time AI at milliwatts, trained on your best operators.";
const DESCRIPTION =
  "We turn raw sensor streams and your best operators' judgement into real-time perception and closed-loop control that run on low-power chips at the edge, from off-the-shelf hardware to custom silicon.";

export const metadata: Metadata = {
  title: { absolute: "Aercrist | Real-time AI at milliwatts" },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: { type: "website", siteName: "Aercrist", title: TITLE, description: DESCRIPTION, url: SITE_URL },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/* Where it runs: one chip each, linking to the section of the site that covers it. */
const APPLICATIONS = [
  { label: "Robots & vehicles", href: "/sensing#sector-autonomy" },
  { label: "Machine health", href: "/sensing#sector-mining" },
  { label: "Pipelines & grid", href: "/sensing#sector-energy" },
  { label: "Ports & rail", href: "/sensing#sector-perimeters" },
  { label: "On-device AI", href: "/model-on-chip#scale" },
  { label: "Data centers", href: "/model-on-chip#scale" },
  { label: "Trading", href: "/deterministic-compute" },
];

const JUMPS = [
  { label: "Capabilities", href: "#capabilities" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Commercial Model", href: "#commercial-model" },
  { label: "FAQ", href: "#faq" },
];

const CAPABILITIES = [
  {
    title: "Event-driven multi-modal perception",
    body: "Asynchronous change streams from event vision, multi-channel acoustic arrays, inertial, vibration and RF sensors, processed on the node. Compute follows what changes, so a static scene costs almost nothing.",
    tags: [">120 dB event vision", "Acoustic arrays", "Inertial & vibration", "RF"],
  },
  {
    title: "Milliwatt-to-low-watt execution",
    body: "A 10–20 mW sentinel listens all the time and wakes only the stage it needs, from milliwatt sensing nodes to low-watt perception and control. Built for battery, solar and bandwidth-limited sites.",
    tags: ["10–150 mW", "Tiered wake-up", "Battery & solar"],
  },
  {
    title: "Expert-to-edge skill distillation",
    body: "We capture the tacit judgement of your best operators from sensor and control logs, and distill it into fast, repeatable perception and control policies that run on the device, in a closed loop.",
    tags: ["Operator logs", "Control policies", "Closed loop"],
  },
  {
    title: "Rapid field-to-deployment velocity",
    body: "Field capture and our simulation pipelines feed synthetic and real data straight into training, so a system moves from its first recording to a field-tested edge deployment fast.",
    tags: ["Field capture", "Simulation pipelines", "Field-tested"],
  },
];

const STEPS = [
  {
    n: "Stage 01",
    title: "Instrument & capture",
    body: "We log your physical sensor streams beside your experts' decisions and control actions, in real operating conditions, on your site.",
    out: "Synchronized sensor and operator logs",
  },
  {
    n: "Stage 02",
    title: "Distill & optimize",
    body: "We train compact event-driven perception and control models, sized to your power, latency and hardware budget from the first iteration, and prove them in simulation.",
    out: "Edge models that fit the budget, with measured numbers",
  },
  {
    n: "Stage 03",
    title: "Deploy at the edge",
    body: "Inference runs on the device with sparse event reporting, on off-the-shelf edge hardware, your own module, or a custom Aercrist chip at volume.",
    out: "A field system that acts locally and reports events",
  },
];

const TRACKS = [
  {
    name: "For commercial & industrial partners",
    tag: "Pilot",
    title: "Pilot on your site, on your hardware.",
    rows: [
      ["Paid scoping pilots", "A defined site, sensor set and success metric, priced up front."],
      ["Co-engineering", "Our engineers work beside yours to fit models, firmware and integration to your operation."],
      ["Custom edge modules", "Perception and control modules on your hardware, an off-the-shelf edge platform, or Aercrist silicon at volume."],
    ],
  },
  {
    name: "For investors",
    tag: "Scale",
    title: "A repeatable skill-to-edge workflow.",
    rows: [
      ["Repeatable workflow", "The same capture, distill and deploy pipeline carries from one vertical to the next."],
      ["Capital-efficient motion", "Paid pilots convert into co-development and deployment contracts, then into silicon."],
      ["Clean ownership", "Aercrist owns the software, training and simulation pipelines it builds."],
    ],
  },
];

const PILLARS = [
  {
    term: "Hardware-agnostic integration",
    detail: "Microcontroller-class devices, edge SoCs and NPUs, FPGAs, a partner's module or our own silicon. We fit the model to the hardware.",
  },
  {
    term: "Aercrist-owned IP",
    detail: "Software, training pipelines and simulation pipelines developed and owned by Aercrist, licensed to partners on clear commercial terms.",
  },
  {
    term: "Contract-ready from day one",
    detail: "Scoped pilots, co-development agreements and deployment licences, with ownership and data terms agreed before work starts.",
  },
];

const FAQS = [
  {
    q: "What hardware do you run on?",
    a: "Whatever fits the job: microcontroller-class devices, edge SoCs and NPUs, FPGAs, a partner's module or off-the-shelf edge hardware. When volume and the power budget call for it, we take the same models to a custom Aercrist chip. Every model is sized to your power, latency and cost budget, and integrates with the sensors and controllers you already run.",
  },
  {
    q: "Where does our data go?",
    a: "Raw audio, video and sensor streams stay on the device. Only compact events leave the site: what changed, where, when, and how confident the model is. The logs we train on during capture are covered by the data terms in your pilot agreement, under NDA.",
  },
  {
    q: "How long does a pilot take?",
    a: "A scoping call fixes the site, the sensors, the decision to automate and the metric that counts as success. The pilot then runs in three phases, capture, distill and deploy, on a timeline agreed up front and sized to your site and hardware.",
  },
  {
    q: "Who owns the IP?",
    a: "Aercrist owns the software, training pipelines and simulation pipelines it develops, and licenses them to partners on clear commercial terms. Your raw data stays yours, and ownership of anything co-developed, up to custom silicon, is written into your agreement before work starts.",
  },
  {
    q: "What do you need from our team?",
    a: "Access to the site and its sensors, a few sessions with the operators whose judgement we are capturing, and one technical contact for integration. We bring the capture tooling, the models and the deployment.",
  },
  {
    q: "Does it work with our existing systems?",
    a: "Yes. Events arrive in the format your stack expects, whether that is a control system, a robot controller, a message bus or an alerting tool, so the edge system slots into the workflow you already run.",
  },
];

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function Head({ id, eyebrow, title, lead }: { id: string; eyebrow: string; title: string; lead: string }) {
  return (
    <div className="cols head-split">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="section__head">
          {title}
        </h2>
      </div>
      <p className="lead">{lead}</p>
    </div>
  );
}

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

      <section className="hero hero--mast land-hero" aria-labelledby="land-title">
        <div className="container">
          <div className="land-hero__grid">
            <div className="land-hero__text">
              <p className="eyebrow">AI on low-power chips</p>
              <h1 id="land-title">{TITLE}</h1>
              <p className="lead">
                We turn raw sensor streams and your experts&apos; judgement into perception and control that run on the
                device, in real time. Raw video and audio stay on site; only compact events leave it.
              </p>
              <div className="hero__actions">
                <a href="#contact" className="btn btn--accent">
                  Start a Pilot Conversation
                  <Arrow />
                </a>
                <a href="#capabilities" className="btn">
                  Explore Capabilities
                </a>
              </div>
            </div>
            <EdgeTelemetry />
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

      <nav className="land-jump" aria-label="On this page">
        <div className="container land-jump__row">
          <ul>
            {JUMPS.map((jump) => (
              <li key={jump.href}>
                <a href={jump.href}>{jump.label}</a>
              </li>
            ))}
          </ul>
          <div className="land-jump__actions">
            <InvestorDeckLink className="btn btn--small">Investor Deck</InvestorDeckLink>
            <a href="#contact" className="btn btn--small btn--accent">
              Book a Pilot Scope
            </a>
          </div>
        </div>
      </nav>

      <section id="capabilities" className="section land-anchor" aria-labelledby="capabilities-head">
        <div className="container">
          <Head
            id="capabilities-head"
            eyebrow="Capabilities"
            title="Sense locally. Decide in real time. Send only what matters."
            lead="Four capabilities, one discipline: put the intelligence where the signal is, and spend energy only when the world changes."
          />
          <ol className="land-caps">
            {CAPABILITIES.map((cap, i) => (
              <li key={cap.title}>
                <span className="land-caps__n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{cap.title}</h3>
                <p>{cap.body}</p>
                <ul className="land-caps__tags">
                  {cap.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="how-it-works" className="section band-night land-band land-anchor" aria-labelledby="how-head">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div className="container relative">
          <Head
            id="how-head"
            eyebrow="How it works"
            title="From your operators' hands to a device that acts on its own."
            lead="Three stages, each ending in something you can measure on site."
          />
          <ol className="ov-stages">
            {STEPS.map((step) => (
              <li key={step.n}>
                <p className="ov-stages__when">{step.n}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <p className="ov-stages__out">
                  <span>Output</span> {step.out}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="commercial-model" className="section land-anchor" aria-labelledby="commercial-head">
        <div className="container">
          <Head
            id="commercial-head"
            eyebrow="Commercial model"
            title="Built to contract. Built to own."
            lead="Two ways in, one clean structure: Aercrist-owned software and pipelines, deployed on whatever edge hardware fits the job, up to custom silicon."
          />
          <div className="land-tracks">
            {TRACKS.map((track, i) => (
              <div key={track.name} className={`twin-tier land-track${i === 0 ? " twin-tier--build" : ""}`}>
                <p className="twin-tier__head">
                  <b>{track.name}</b>
                  <span>{track.tag}</span>
                </p>
                <p className="land-track__title">{track.title}</p>
                <dl>
                  {track.rows.map(([term, detail]) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>
                {i === 0 ? (
                  <a href="#contact" className="btn btn--accent twin-tier__cta">
                    Book a Pilot Scope
                    <Arrow />
                  </a>
                ) : (
                  <InvestorDeckLink className="btn twin-tier__cta">
                    Request the Investor Deck
                    <Arrow />
                  </InvestorDeckLink>
                )}
              </div>
            ))}
          </div>
          <dl className="land-pillars">
            {PILLARS.map((pillar) => (
              <div key={pillar.term}>
                <dt>{pillar.term}</dt>
                <dd>{pillar.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="edge-budget" className="section band-well land-anchor" aria-labelledby="budget-head">
        <div className="container">
          <Head
            id="budget-head"
            eyebrow="Edge budget explorer"
            title="Pick your site. See what raw streaming costs you."
            lead="Continuous raw streaming against event-driven local processing, on the three budgets that decide an edge deployment."
          />
          <EdgeBudget />
        </div>
      </section>

      <section id="faq" className="section land-anchor" aria-labelledby="faq-head">
        <div className="container cols land-faq">
          <div className="land-faq__head">
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-head" className="section__head">
              The questions every pilot starts with.
            </h2>
            <p className="lead">
              Something else? Write to{" "}
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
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

      <section id="contact" className="section band-night land-band land-anchor" aria-labelledby="contact-head">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div aria-hidden className="footer__glow pointer-events-none absolute inset-x-0 bottom-0" />
        <div className="container relative land-contact">
          <div>
            <p className="eyebrow">Start a pilot conversation</p>
            <h2 id="contact-head" className="section__head">
              Tell us where the signal is. We&apos;ll scope the pilot.
            </h2>
            <p className="lead land-contact__lead">
              One message is enough to start: your site, your sensors, and the decision you want made at the edge.
            </p>
            <dl className="land-contact__facts">
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                    {CONTACT_EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt>What happens next</dt>
                <dd>A reply from the engineering team, then a scoping call to agree the site, sensors and success metric.</dd>
              </div>
            </dl>
          </div>
          <PilotIntake />
        </div>
      </section>
    </PageFrame>
  );
}
