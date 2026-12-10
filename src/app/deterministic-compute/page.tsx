import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { JitterPlate } from "@/components/overview/JitterPlate";

/* Deterministic Compute: Track 03, for quantitative trading firms, financial infrastructure teams and
   ultra-low-latency systems engineers. Where the jitter comes from, what we compile into RTL, the exact-arithmetic
   result from the open Inkling 2 study, and the three-step engagement path. */

const PAGE_URL = "https://aercrist.com/deterministic-compute";
const TITLE = "Fixed cycle counts, from tick to decision.";
const DESCRIPTION =
  "Custom deterministic RTL on FPGA and TSMC silicon for high-frequency trading and ultra-low-latency pipelines: feed parsing, signal extraction, sequence scoring and inline validation in one fixed-latency datapath.";
const INKLING = "/model-on-chip/studies/inkling-2-small-inner-loop-silicon";

export const metadata: Metadata = {
  title: "Deterministic Compute",
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: "Deterministic Compute | Aercrist",
    description: DESCRIPTION,
    url: PAGE_URL,
  },
  twitter: { card: "summary", title: "Deterministic Compute | Aercrist", description: DESCRIPTION },
};

const SPECS = [
  { value: "Fixed", label: "Cycle count per decision, the same on the first tick and the millionth" },
  { value: "0", label: "Garbage-collection pauses, kernel launches, context switches or interrupts on the path" },
  { value: "ns–µs", label: "Tick-to-action, set by pipeline depth and clock, not by the load" },
  { value: "Bit-exact", label: "Fixed-point results that match your reference model, every time" },
];

const JITTER = [
  {
    source: "Kernel and OS",
    cost: "Interrupts, scheduler decisions and context switches land at random points in the path.",
    fix: "No operating system on the path. The pipeline is the program.",
  },
  {
    source: "The bus",
    cost: "Each PCIe round trip to an accelerator and back adds latency and its own variance.",
    fix: "The network interface, the parser and the decision logic sit on one device.",
  },
  {
    source: "Multi-hop memory",
    cost: "A cache miss to DRAM costs a hundred nanoseconds or more, and whether it happens depends on everything else running.",
    fix: "Book state, features and weights live in on-chip SRAM and registers, one cycle from the logic.",
  },
  {
    source: "The runtime",
    cost: "Garbage collection, JIT warm-up and GPU kernel launches stall the path when you can least afford it.",
    fix: "Nothing to collect, compile or launch. Every stage is placed and timed at build.",
  },
];

const DATAPATH = [
  {
    term: "Feed and packet parsing",
    detail:
      "Market data and order-entry protocols decoded at line rate, with the order book built and updated in on-chip memory as packets arrive.",
  },
  {
    term: "Signal extraction",
    detail:
      "Your features computed in fixed-point as streaming filters: imbalances, moving statistics, cross-venue deltas, updated on every tick in a known number of cycles.",
  },
  {
    term: "Compact sequence scoring",
    detail:
      "State-space and linear sequence models carry their history in a fixed-size state, so the score for each tick is the same small amount of arithmetic, unrolled into hardware.",
  },
  {
    term: "Inline validation",
    detail:
      "Risk limits, order sanity checks and physical or command trust filtering run in the same pipeline, so every action is checked without leaving the device.",
  },
];

const PATH = [
  {
    n: "01",
    title: "Measured workload study",
    when: "Months 1–3",
    body: "Under strict NDA, we profile your current path on your captures: where each nanosecond goes, which stages carry the variance, and what a fixed-latency pipeline would do with them. A cycle-accurate model gives you the latency and cost numbers before any hardware.",
  },
  {
    n: "02",
    title: "FPGA datapath",
    when: "Months 4–12",
    body: "The pipeline in custom RTL on an FPGA card in your rack: parsing, features, scoring and validation, verified bit-exact against your reference and measured on live or replayed production feeds.",
  },
  {
    n: "03",
    title: "Custom ASIC tape-out",
    when: "Months 12–24",
    body: "When the logic is stable and the margin justifies it, the same datapath goes to TSMC: lower latency, lower power, and a design nobody else can buy. Owned cleanly under your agreement.",
  },
];

export default function Page() {
  return (
    <PageFrame tone="night">
      <section className="hero band-night hero--mast dc-hero">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <div className="container relative">
          <div className="cols hero__grid">
            <div className="hero__head">
              <p className="eyebrow">Track 03 · Deterministic &amp; ultra-low-latency compute</p>
              <h1>{TITLE}</h1>
            </div>
            <div className="hero__side">
              <p className="lead">{DESCRIPTION}</p>
              <div className="hero__actions">
                <Link href="/contact?track=hft" className="btn btn--accent">
                  Scope a latency study
                </Link>
                <Link href={INKLING} className="btn">
                  Exact-accumulation study
                </Link>
              </div>
            </div>
          </div>
          <JitterPlate />
        </div>
      </section>

      <section className="section" aria-labelledby="dc-specs">
        <div className="container">
          <div className="cols head-split">
            <h2 id="dc-specs" className="section__head">
              When microseconds decide the outcome, the average is the wrong number.
            </h2>
            <p className="lead">
              A software path can be fast on a good day. What costs money is the tail: the one tick in ten thousand
              that waited on an interrupt, a cache miss or a collector. A pipeline in RTL has no tail to speak of,
              because it does the same work in the same cycles every time.
            </p>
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

      <section id="jitter" className="section band-well" aria-labelledby="jitter-head">
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">Where jitter comes from</p>
              <h2 id="jitter-head" className="section__head">
                Four sources, removed by construction.
              </h2>
            </div>
            <p className="lead">
              Each one is a shared resource the path has to wait for. We take the path off the shared resources.
            </p>
          </div>
          <div className="dc-table" role="table" aria-label="Sources of jitter and how the pipeline removes them">
            <div className="dc-table__row dc-table__row--head" role="row">
              <span role="columnheader">Source</span>
              <span role="columnheader">What it costs a software path</span>
              <span role="columnheader">In a custom datapath</span>
            </div>
            {JITTER.map((row) => (
              <div key={row.source} className="dc-table__row" role="row">
                <span role="cell" className="dc-table__source">
                  {row.source}
                </span>
                <span role="cell">{row.cost}</span>
                <span role="cell" className="dc-table__fix">
                  {row.fix}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="datapath" className="section" aria-labelledby="datapath-head">
        <div className="container cols how">
          <div className="how__head">
            <p className="eyebrow">What we compile into RTL</p>
            <h2 id="datapath-head" className="section__head">
              One pipeline, wire to wire.
            </h2>
            <p className="lead how__close">
              Every stage between the packet arriving and the order leaving, in one clocked datapath, co-designed
              from a clean sheet around your strategy&apos;s logic.
            </p>
          </div>
          <ol className="steps">
            {DATAPATH.map((item, i) => (
              <li key={item.term}>
                <span className="steps__number" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{item.term}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-night dc-exact" aria-labelledby="exact-head">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div className="container relative cols head-split">
          <div>
            <p className="eyebrow">Exact arithmetic, in the open</p>
            <h2 id="exact-head" className="section__head">
              Exact accumulation made the circuit faster, not slower.
            </h2>
          </div>
          <div>
            <p className="lead">
              In our open Inkling 2 Small study we built an NVFP4 dot-product block two ways and laid both out on
              ASAP7. Taking the floating-point adder out of the loop and summing exactly in fixed-point cut the clock period by{" "}
              <b>29%</b>, and the answer no longer depends on the order of the sum. The same property makes a trading
              datapath reproducible to the bit.
            </p>
            <div className="hero__actions">
              <Link href={INKLING} className="btn">
                Read the Inkling 2 Small study
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="engage" className="section" aria-labelledby="engage-head">
        <div className="container">
          <div className="cols head-split">
            <div>
              <p className="eyebrow">Engagement path</p>
              <h2 id="engage-head" className="section__head">
                Study, FPGA, silicon.
              </h2>
            </div>
            <p className="lead">
              Clean-sheet co-design under strict NDA. Your strategies, features and captures stay yours; the design
              is built for you and owned by you. The months below are the standard path; a compressed program, with a
              larger team working in parallel, reaches tape-out in as little as four months.
            </p>
          </div>
          <ol className="ov-stages">
            {PATH.map((step) => (
              <li key={step.n}>
                <p className="ov-stages__when">
                  Step {step.n} · {step.when}
                </p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-night" aria-labelledby="dc-close">
        <div className="container">
          <h2 id="dc-close" className="close-line">
            Same cycles, every tick.
          </h2>
          <div className="hero__actions">
            <Link href="/contact?track=hft" className="btn btn--accent">
              Scope a latency study
            </Link>
            <Link href="/approach#build" className="btn">
              How a build works
            </Link>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
