import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { EdgeBudget } from "@/components/sensing/EdgeBudget";
import { EdgeTelemetry } from "@/components/sensing/EdgeTelemetry";
import { SensingHero } from "@/components/sensing/SensingHero";
import { SignalStrip } from "@/components/sensing/SignalStrip";
import { UseCaseViewer } from "@/components/sensing/UseCaseViewer";

/* Sensing & Autonomy: the former home page, sharpened for industrial and autonomous builds. The hero scene, the
   live telemetry demo (raw stream against event-driven edge), the tiered wake-up architecture with the signal strip,
   the four verticals in the viewer, the edge budget explorer, integration, and the engagement path. */

const PAGE_URL = "https://aercrist.com/sensing";
const TITLE = "Always-on sensing and edge autonomy, at 10 to 150 mW.";
const DESCRIPTION =
  "Custom sensor-processors and edge systems that listen, watch and feel for months on solar or a small battery, classify and locate on the chip, and send event metadata instead of raw video.";

export const metadata: Metadata = {
  title: { absolute: `Sensing & Autonomy | Aercrist` },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: [{ url: "/images/sensing/og.jpg", width: 1200, height: 630, alt: "A sensing node on dithered ground, sending an alert" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/sensing/og.jpg"],
    title: TITLE,
    description: DESCRIPTION,
  },
};

const SPECS = [
  { value: "10–20 mW", label: "Always-on sentinel: one low-rate channel, listening all the time" },
  { value: ">120 dB", label: "Event vision dynamic range: direct sun, night and glare in one frame" },
  { value: "<1 bit/s", label: "Idle telemetry: no continuous raw video or audio backhaul" },
  { value: "Months", label: "On a small solar panel or battery, with zero cabling" },
];

const TIERS = [
  {
    term: "Sentinel",
    power: "10–20 mW",
    detail:
      "One low-rate channel runs all the time: a microphone, an accelerometer or a single event-vision pixel group. A state-space detector on the chip decides whether anything changed.",
  },
  {
    term: "Wake the array",
    power: "on an event",
    detail:
      "Only when the sentinel fires does the node wake the rest: a multi-channel acoustic array for beamforming, >120 dB event vision, thermal, vibration, or passive RF direction-of-arrival.",
  },
  {
    term: "Classify and locate on the chip",
    power: "milliseconds",
    detail:
      "State-space and neuromorphic classifiers run beside their weights in local SRAM. The node decides what it sensed and where it is, with a bearing or a position, before anything leaves it.",
  },
  {
    term: "Send the event, not the stream",
    power: "bytes",
    detail:
      "A compact record goes out: what, where, when and how sure. LoRa, LTE-M, mesh radio or a fieldbus all carry it, and the system around it can act on it at once.",
  },
];

const INTEGRATION = [
  {
    term: "Into the systems you run",
    detail:
      "Event records land in SCADA, historian, VMS, CMMS or fleet systems over MQTT, Modbus, OPC UA or your own API. A located event can shut a valve, stop a machine or dispatch a crew.",
  },
  {
    term: "Onto the platform you build",
    detail:
      "For robots and driverless vehicles the sensor-processor sits on the platform's own bus, with perception and the control policy on the chip, so the vehicle keeps working when the link does not.",
  },
  {
    term: "Owned cleanly by you",
    detail:
      "Each node is clean-sheet silicon and firmware for your sensors and your environment, built and owned under your commercial agreement.",
  },
];

export default function Page() {
  return (
    <PageFrame tone="night" overlay>
      <SensingHero>
        <div className="cols hero__grid">
          <div className="hero__head">
            <p className="eyebrow">Track 01 · Sensing &amp; Autonomy</p>
            <h1>{TITLE}</h1>
          </div>
          <div className="hero__side">
            <p className="lead">{DESCRIPTION}</p>
            <div className="hero__actions">
              <Link href="/contact?track=sensing" className="btn btn--accent">
                Scope a sensing build
              </Link>
            </div>
          </div>
        </div>
      </SensingHero>

      <section className="section" aria-labelledby="what-it-does">
        <div className="container">
          <div className="cols head-split">
            <h2 id="what-it-does" className="section__head">
              Most of the time, nothing happens.
            </h2>
            <p className="lead">
              A camera streaming an empty pipeline corridor spends almost all its power, bandwidth and storage on
              nothing. Our nodes spend almost nothing until something changes, then wake exactly the sensors that
              event needs and decide on the chip what it was and where.
            </p>
          </div>
          <div className="sense-demo">
            <EdgeTelemetry />
            <div className="sense-demo__text">
              <p className="eyebrow">Watch it run</p>
              <p className="sense-demo__line">One site, two pipelines.</p>
              <p>
                The top lane streams a 1080p camera to the cloud: about half a megabyte every second, whether anything
                happens or not. The bottom lane is an event-driven node: a sentinel listens at milliwatts, and when
                the signal changes it wakes, decides on the device and sends one 64-byte event.
              </p>
              <p>Press Inject a signal change to wake it yourself.</p>
            </div>
          </div>
          <dl className="spec">
            {SPECS.map((spec) => (
              <div key={spec.value}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="architecture" className="section band-well" aria-labelledby="tiered-wake-up">
        <div className="container cols how">
          <div className="how__head">
            <p className="eyebrow">Architecture</p>
            <h2 id="tiered-wake-up" className="section__head">
              Tiered wake-up.
            </h2>
            <p className="lead how__close">
              Power follows information. The always-on path is a few milliwatts; the full array runs only for the
              seconds an event lasts, so a node with four sensors costs about as much to run as one.
            </p>
          </div>
          <ol className="steps">
            {TIERS.map((tier, index) => (
              <li key={tier.term}>
                <span className="steps__number" aria-hidden>
                  {String(index + 1).padStart(2, "0")} · {tier.power}
                </span>
                <h3>{tier.term}</h3>
                <p>{tier.detail}</p>
              </li>
            ))}
          </ol>
          <SignalStrip />
        </div>
      </section>

      <section id="verticals" className="section band-night" aria-labelledby="verticals-heading">
        <div className="container">
          <div className="iv-head">
            <h2 id="verticals-heading" className="section__head">
              Four verticals.
            </h2>
            <p className="lead">
              One architecture, configured per site: the sensors, the classifier and the power budget change; the
              tiered wake-up and the on-chip decision do not. Pick a use case to see what the node senses and what
              happens when something changes.
            </p>
          </div>
          <UseCaseViewer />
        </div>
      </section>

      <section id="edge-budget" className="section band-well" aria-labelledby="edge-budget-head">
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">Edge budget explorer</p>
              <h2 id="edge-budget-head" className="section__head">
                Pick your site. See what raw streaming costs you.
              </h2>
            </div>
            <p className="lead">
              Continuous raw streaming against event-driven local processing, on the three budgets that decide an
              edge deployment: power, backhaul and response time.
            </p>
          </div>
          <EdgeBudget />
        </div>
      </section>

      <section className="section" aria-labelledby="how-it-fits">
        <div className="container cols how">
          <div className="how__head">
            <h2 id="how-it-fits" className="section__head">
              How it fits.
            </h2>
          </div>
          <ul className="steps">
            {INTEGRATION.map((item) => (
              <li key={item.term}>
                <h3>{item.term}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-well" aria-labelledby="engage">
        <div className="container cols head-split">
          <h2 id="engage" className="section__head">
            From your site data to a fielded node.
          </h2>
          <div>
            <p className="lead">
              A paid three-month study on your recorded streams sets the power, latency and detection numbers. Then
              an FPGA and board prototype proven in the field, then foundry silicon: tape-out in as little as four
              months on a compressed program, or 12 to 24 months on the standard path.
            </p>
            <div className="hero__actions">
              <Link href="/approach#build" className="btn">
                How a build works
              </Link>
              <Link href="/model-on-chip" className="btn">
                Model on Chip
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-night" aria-labelledby="close-line">
        <div className="container">
          <h2 id="close-line" className="close-line">
            If something needs watching all the time, we can make it cheap enough to watch.
          </h2>
          <div className="hero__actions">
            <Link href="/contact?track=sensing" className="btn btn--accent">
              Scope a sensing build
            </Link>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
