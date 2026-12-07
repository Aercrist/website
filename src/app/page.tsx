import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { ArchitecturePlate } from "@/components/overview/ArchitecturePlate";
import { PauseScope } from "@/components/silicon/fx/PauseScope";

/* The company page: one physics thesis, three commercial tracks, how a build runs (study first, silicon at the end), the public proof,
   and the close. Every figure in "We show our working" comes from an open study; change a number there and change
   it here. The tracks link to their own pages (src/lib/site-map.ts lists them for the header and footer). */

const SITE_URL = "https://aercrist.com";
const TITLE =
  "Clean-sheet silicon and edge systems, shaped around one workload.";
const DESCRIPTION =
  "General-purpose chips waste power and time moving data they never needed. We design custom ASICs, FPGA pipelines, and milliwatt sensor-processors from scratch—taking hard real-time sensing, model inference, and microsecond execution from physics to TSMC tape-out.";

export const metadata: Metadata = {
  title: { absolute: `Aercrist | ${TITLE}` },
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
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const BONSAI = "/model-on-chip/studies/ternary-bonsai-27b-silicon";
const INKLING = "/model-on-chip/studies/inkling-2-small-inner-loop-silicon";
const DSV41 = "/model-on-chip/studies/deepseek-v41-flash-decode-silicon";

const THESIS = [
  {
    figure: "1,000–20,000x",
    term: "Moving a byte costs more than using it.",
    detail:
      "Fetching an operand from off-die DRAM or HBM costs roughly 1,000 to 20,000 times the energy of the arithmetic done on it. On a general-purpose chip most of the power bill is data movement, not compute.",
  },
  {
    figure: "~50%",
    term: "Nothing changing should cost nothing.",
    detail:
      "A camera polling a static scene at 30 frames a second pays for frames that carry nothing new. On four GB300s, DeepSeek-V4.1-Flash spends about half of every decode step waiting on hundreds of sequential kernel stages.",
  },
  {
    figure: "19 vs 212 mJ",
    term: "A fixed workload earns its own silicon.",
    detail:
      "When a sensor stream, a control policy, a market feed or an AI model holds its structure, the datapath can be shaped to it with the state beside the logic. In our open Ternary Bonsai study that puts a token at 19 mJ, against 212 mJ streaming the weights from HBM.",
  },
];

const TRACKS = [
  {
    n: "01",
    title: "Always-On Sensing & Edge Autonomy",
    href: "/sensing",
    body: "Multi-modal acoustic beamforming, >120 dB event vision, vibration and RF direction-finding at 10–150 mW. For off-grid infrastructure, mining and energy assets, and GPS-independent autonomous platforms that run for months on solar or tiny batteries and send compact event metadata instead of continuous video.",
    specs: ["10–150 mW", ">120 dB vision", "<1 bit/s idle"],
    cta: "Sensing & Autonomy",
  },
  {
    n: "02",
    title: "Model on Chip",
    href: "/model-on-chip",
    body: "Custom inference cores and SoCs co-designed around your state-space, hybrid-transformer, ternary or low-bit, or mixture-of-experts model, with weights in tiled SRAM or a persistent deterministic pipeline, to cut joules per token and tail latency.",
    specs: ["19 vs 212 mJ/token", "2.1x decode", "SSM · hybrid · MoE"],
    cta: "Model on Chip",
  },
  {
    n: "03",
    title: "Deterministic & Ultra-Low-Latency Compute",
    href: "/deterministic-compute",
    body: "Cycle-accurate custom RTL, FPGA acceleration and bespoke TSMC ASIC datapaths for high-frequency trading, real-time tick-to-decision execution, and inline hardware signal and trust filtering, where jitter and microseconds decide the outcome.",
    specs: ["Fixed cycle counts", "ns–µs tick-to-action", "Exact fixed-point"],
    cta: "Deterministic Compute",
  },
];

const LADDER = [
  {
    stage: "Stage 01",
    months: "Months 1–3",
    span: [0, 3],
    title: "Study & measured numbers",
    body: "A paid technical study on your real workload, sensor streams or model weights, under NDA. Cycle-accurate simulation, RTL and layout proof, and exact power, latency and cost numbers before you commit to a hardware build.",
    out: "Architecture, simulator, RTL proof, the numbers",
  },
  {
    stage: "Stage 02",
    months: "Months 4–12",
    span: [3, 12],
    title: "FPGA / prototype",
    body: "Full custom RTL, multi-sensor and board integration, or the accelerator datapath, verified in hardware and proven on live field or production workloads.",
    out: "Verified RTL, FPGA or field prototype, measured results",
  },
  {
    stage: "Stage 03",
    months: "Months 12–24",
    span: [12, 24],
    title: "TSMC tape-out & production",
    body: "Foundry physical design, verification, tape-out, bring-up, and board and software integration, owned cleanly under your commercial agreement, with optional ongoing silicon roadmap support.",
    out: "GDSII, silicon, boards, software, roadmap",
  },
];

const PROOF = [
  {
    href: BONSAI,
    label: "Ternary Bonsai 2.5 27B",
    figure: "19 mJ",
    detail:
      "per token with the weights in on-chip SRAM, against 212 mJ streaming them from HBM.",
  },
  {
    href: INKLING,
    label: "Inkling 2 Small · NVFP4",
    figure: "−29%",
    detail:
      "clock period for the dot-product block with exact accumulation, placed and routed on ASAP7.",
  },
  {
    href: DSV41,
    label: "DeepSeek-V4.1-Flash",
    figure: "2.1x",
    detail:
      "decode speed from one persistent program, on 44% less power than four GB300s.",
  },
];

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Aercrist",
    legalName: "Aercrist, Inc.",
    url: SITE_URL,
    logo: `${SITE_URL}/press/logos/aercrist-lockup-black.png`,
    email: "partners@aercrist.com",
    description: DESCRIPTION,
    areaServed: [
      "United States",
      "European Union",
      "United Kingdom",
      "Singapore",
      "Australia",
    ],
  };

  return (
    <PageFrame tone="night">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="hero band-night hero--mast ov-hero">
        <div
          aria-hidden
          className="si-blueprint pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="si-grain pointer-events-none absolute inset-0"
        />
        <div className="container relative">
          <div className="cols hero__grid">
            <div className="hero__head">
              <p className="eyebrow">
                Custom silicon &amp; deterministic edge systems
              </p>
              <h1>{TITLE}</h1>
            </div>
            <div className="hero__side">
              <p className="lead">{DESCRIPTION}</p>
              <div className="hero__actions">
                <Link href="/contact?stage=study" className="btn btn--accent">
                  Start a Technical Study
                </Link>
                <Link href="/model-on-chip/studies" className="btn">
                  Explore Open Silicon Studies
                </Link>
              </div>
            </div>
          </div>
          <PauseScope className="ov-hero__plate">
            <ArchitecturePlate />
          </PauseScope>
        </div>
      </section>

      <section id="thesis" className="section" aria-labelledby="thesis-head">
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">The physics thesis</p>
              <h2 id="thesis-head" className="section__head">
                Compute on change. Keep state beside the logic.
              </h2>
            </div>
            <p className="lead">
              A leak detector on a pipeline, a decode step in a language model
              and a tick-to-trade path look like three industries. On silicon
              they are one problem: too many bytes moved too far, too often, for
              too little new information.
            </p>
          </div>
          <ol className="ov-thesis">
            {THESIS.map((item, i) => (
              <li key={item.term}>
                <span className="ov-thesis__n">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="ov-thesis__figure">{item.figure}</p>
                <h3>{item.term}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="tracks"
        className="section band-night ov-tracks-band"
        aria-labelledby="tracks-head"
      >
        <div
          aria-hidden
          className="si-blueprint pointer-events-none absolute inset-0"
        />
        <div className="container relative">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">Three commercial tracks</p>
              <h2 id="tracks-head" className="section__head">
                One method, three markets.
              </h2>
            </div>
            <p className="lead">
              Each track is the same discipline applied to a different stream:
              measure the workload, shape the datapath to it, put the state next
              to the logic, and take it to silicon.
            </p>
          </div>
          <ul className="ov-tracks">
            {TRACKS.map((track) => (
              <li key={track.n}>
                <Link href={track.href} className="ov-track">
                  <span className="ov-track__n">Track {track.n}</span>
                  <span className="ov-track__title">{track.title}</span>
                  <span className="ov-track__body">{track.body}</span>
                  <span className="ov-track__specs">
                    {track.specs.map((spec) => (
                      <span key={spec}>{spec}</span>
                    ))}
                  </span>
                  <span className="ov-track__go">
                    {track.cta}
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      aria-hidden
                    >
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="build" className="section" aria-labelledby="build-head">
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">How a build works</p>
              <h2 id="build-head" className="section__head">
                Numbers first, then hardware, then silicon.
              </h2>
            </div>
            <p className="lead">
              It starts with a technical study on your own data: within three
              months you hold measured power, latency and cost, and a clear
              decision on hardware. From there, an FPGA or field prototype, then
              TSMC silicon. The full path to custom silicon runs 12 to 24 months
              end to end, and each stage ends in something you own.
            </p>
          </div>
          <div className="ov-ladder" aria-hidden="true">
            <div className="ov-ladder__scale">
              {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((m) => (
                <span key={m} style={{ left: `${(m / 24) * 100}%` }}>
                  {m}
                </span>
              ))}
            </div>
            <div className="ov-ladder__bars">
              {LADDER.map((step, i) => (
                <span
                  key={step.stage}
                  className={`ov-ladder__bar ov-ladder__bar--${i}`}
                  style={{
                    left: `${(step.span[0] / 24) * 100}%`,
                    width: `${((step.span[1] - step.span[0]) / 24) * 100}%`,
                  }}
                >
                  {step.stage}
                </span>
              ))}
            </div>
          </div>
          <ol className="ov-stages">
            {LADDER.map((step) => (
              <li key={step.stage}>
                <p className="ov-stages__when">
                  {step.stage} · {step.months}
                </p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <p className="ov-stages__out">
                  <span>You own</span> {step.out}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="proof"
        className="section band-well"
        aria-labelledby="proof-head"
      >
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">Public engineering proof</p>
              <h2 id="proof-head" className="section__head">
                We show our working.
              </h2>
            </div>
            <p className="lead">
              Three open hardware studies with their RTL, ASAP7 layout scripts
              and simulators, a map of every company building inference silicon,
              and a team that has taken event-driven and state-space processors
              through 130 nm and 65 nm foundry tape-outs and into the field.
            </p>
          </div>
          <ul className="ov-proof">
            {PROOF.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="ov-proof__card">
                  <span className="ov-proof__label">{item.label}</span>
                  <span className="ov-proof__figure">{item.figure}</span>
                  <span className="ov-proof__detail">{item.detail}</span>
                  <span className="ov-proof__go">Read the study</span>
                </Link>
              </li>
            ))}
            <li>
              <a href="/model-on-chip/market" className="ov-proof__card">
                <span className="ov-proof__label">AI silicon market map</span>
                <span className="ov-proof__figure">127</span>
                <span className="ov-proof__detail">
                  companies building inference silicon, by segment, stage and
                  product.
                </span>
                <span className="ov-proof__go">Open the map</span>
              </a>
            </li>
          </ul>
          <dl className="spec ov-record">
            <div>
              <dt>
                Foundry tape-outs of event-driven and state-space AI processors
              </dt>
              <dd>130 nm · 65 nm</dd>
            </div>
            <div>
              <dt>Open hardware studies, with RTL, layout and simulators</dt>
              <dd>3</dd>
            </div>
            <div>
              <dt>From the physics to GDSII, in one team</dt>
              <dd>RTL → GDSII</dd>
            </div>
            <div>
              <dt>Multi-modal systems taken into real-world deployment</dt>
              <dd>Field-proven</dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        className="section band-night ov-close"
        aria-labelledby="close-head"
      >
        <div
          aria-hidden
          className="si-blueprint pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="footer__glow pointer-events-none absolute inset-x-0 bottom-0"
        />
        <div className="container relative cols head-split">
          <div>
            <p className="eyebrow">US · Europe · Singapore · Australia</p>
            <h2 id="close-head" className="close-line">
              One workload. Measured numbers. Your silicon.
            </h2>
          </div>
          <div>
            <p className="lead">
              We are taking on commercial build partners and strategic investors
              across the United States, Europe, Singapore and Australia. Tell us
              the workload and the constraint that hurts most; Ben reads and
              replies to every message himself.
            </p>
            <div className="hero__actions">
              <Link href="/contact?stage=study" className="btn btn--accent">
                Start a Technical Study
              </Link>
              <Link href="/contact?stage=build" className="btn">
                Talk to Us About a Build
              </Link>
            </div>
            <p className="ov-close__investors">
              Strategic investors and co-funding partners:{" "}
              <Link href="/contact?track=investment" className="link">
                start here
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
