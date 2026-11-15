import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bars, Legend, type BarRow } from "@/components/blog/figures";
import { StepSplit, type StepPart } from "@/components/blog/StepSplit";
import "../post.css";

const URL = "https://aercrist.com/blog/deepseek-decode-headroom";
const TITLE = "Half of every DeepSeek decode step is waiting. Here is how to get it back.";
const DESCRIPTION =
  "We modelled Baseten's record-setting DeepSeek-V4.1 engine op by op. About half of each step is fixed latency, which leaves 2x on the table: first in software, then in silicon at a third of the cost per token.";
const PUBLISHED = "2026-11-15";
const MAILTO = "mailto:partners@aercrist.com?subject=Aercrist";
const REPO = "https://github.com/Aercrist/dsv41-accel-study";

export const metadata: Metadata = {
  title: "Half of every DeepSeek decode step is waiting",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    publishedTime: `${PUBLISHED}T17:00:00.000Z`,
    authors: ["Ben Blaine"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/* Every number below comes from the open study at REPO: `make reproduce` regenerates all of them.
   Numbers marked measured are Baseten's, from the deepseek-ultrafast README. Everything else is the
   output of our calibrated performance model, and the page says so where it appears. */

const STATS = [
  { value: "56%", label: "of each 3.30 ms decode step is fixed latency, not weight streaming", src: "Aercrist model" },
  { value: "2.1x", label: "decode speed on the same 4 x GB300, from a dataflow-style runtime", src: "Aercrist model" },
  { value: "3.9x", label: "tokens per joule for a decode ASIC against today's engine", src: "Aercrist model" },
  { value: "3.2x", label: "lower cost per token for the same ASIC, owned hardware", src: "Aercrist model" },
];

const STEP: StepPart[] = [
  { name: "Waiting on stage hand-offs", ms: 1.64, tone: "wait" },
  { name: "All-reduce across 4 GPUs", ms: 0.21, tone: "link" },
  { name: "Streaming weights from HBM", ms: 1.42, tone: "mem" },
  { name: "Arithmetic", ms: 0.02, tone: "math" },
];

const LADDER: BarRow[] = [
  { name: "Today's engine", sub: "Measured 1,740", value: 1697, label: "1,697" },
  { name: "Persistent program", sub: "One launch per step", value: 2736, label: "2,736" },
  { name: "Flag hand-offs", sub: "No grid barriers", value: 2919, label: "2,919" },
  { name: "Cross-layer prefetch", sub: "Same 4 x GB300", value: 3596, label: "3,596", hi: true },
  { name: "MDA-1 silicon", sub: "Same 8 TB/s", value: 3656, label: "3,656", hi: true },
];

const TOKENS_PER_JOULE: BarRow[] = [
  { name: "4 x GB300, today", value: 0.51, label: "0.51" },
  { name: "4 x GB300, dataflow software", value: 1.07, label: "1.07" },
  { name: "4 x MDA-1", value: 1.95, label: "1.95", hi: true },
];

const COST: BarRow[] = [
  { name: "4 x GB300, today", value: 0.91, label: "$0.91" },
  { name: "4 x GB300, dataflow software", value: 0.43, label: "$0.43" },
  { name: "4 x MDA-1", value: 0.27, label: "$0.27", hi: true },
];

const PLATFORMS: { name: string; speed: string; tpj: string; note: string; fresh?: boolean }[] = [
  { name: "4 x GB300, deepseek-ultrafast", speed: "1,740 measured", tpj: "0.51", note: "Baseten's published record" },
  { name: "8 x B300, deepseek-ultrafast", speed: "2,060 measured", tpj: "0.39", note: "Twice the GPUs, 22% faster per step" },
  { name: "16 x Alveo V80 FPGA", speed: "1,180", tpj: "0.49", note: "Not enough bandwidth per card" },
  { name: "4 x GB300, dataflow software", speed: "3,596", tpj: "1.07", note: "No new silicon" },
  { name: "4 x MDA-1", speed: "3,656", tpj: "1.95", note: "Matches the software, at half the energy", fresh: true },
  { name: "4 x Rubin, today's software", speed: "2,284", tpj: "0.53", note: "2.4x the bandwidth, +35%" },
  { name: "4 x Rubin, dataflow software", speed: "6,149", tpj: "1.42", note: "Bandwidth pays once the waiting is gone" },
  { name: "4 x MDA-1 with HBM4", speed: "6,159", tpj: "2.67", note: "The same design at Rubin's bandwidth", fresh: true },
];

const SPEC = [
  { term: "Package", detail: "2 dies, 8 x HBM3E, 8 TB/s: the same bandwidth as GB300" },
  { term: "Compute", detail: "2 PF FP8, 4 PF FP4, a 16-row matrix engine" },
  { term: "Routing", detail: "A hardware MoE router, verified in RTL: 98 cycles" },
  { term: "Network", detail: "All-reduce in the fabric, no kernel on either side" },
  { term: "Engram", detail: "196B lookup parameters in LPDDR, about 23 MB/s of reads" },
];

const LESSONS = [
  {
    year: "01",
    name: "Bandwidth is not the bottleneck yet.",
    change: "HBM is busy about 37% of the step. Doubling the GPUs bought 22% per step, not 2x.",
  },
  {
    year: "02",
    name: "Big matrix engines sit idle.",
    change: "A 128 x 128 systolic array runs decode GEMVs at 0.3–1.5% utilisation in SCALE-Sim. MDA-1 uses 16 rows.",
  },
  {
    year: "03",
    name: "Expert caching does not save you.",
    change: "With 6 verify rows and top-k routing, LRU, LFU and even Belady's optimum barely cut the bytes per step.",
  },
  {
    year: "04",
    name: "FPGAs are the wrong tool here.",
    change: "Sixteen Alveo V80 cards reach 1,180 tok/s. Batch-1 MoE decode needs HBM bandwidth an FPGA card cannot carry.",
  },
  {
    year: "05",
    name: "Lookup memory belongs off the HBM.",
    change: "Engram's 196B parameters are read at about 23 MB/s. Cheap LPDDR holds them and frees HBM for the weights.",
  },
];

const SOURCES: { label: string; links: { text: string; href: string }[]; tail?: string }[] = [
  {
    label: "Aercrist, ",
    links: [{ text: "Decode silicon for DeepSeek-V4.1-Flash", href: REPO }],
    tail: ". The simulator, configs, results, figures and RTL behind every modelled number on this page. MIT licence.",
  },
  {
    label: "Baseten, ",
    links: [{ text: "deepseek-ultrafast", href: "https://github.com/basetenlabs/deepseek-ultrafast" }],
    tail: ". The engine studied here, and the source of every measured number.",
  },
  {
    label: "DeepSeek-AI, ",
    links: [{ text: "DeepSeek-V4.1-Flash", href: "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash" }],
    tail: ", its configuration, checkpoint headers and technical report.",
  },
  {
    label: "Georgia Tech Synergy Lab, ",
    links: [{ text: "SCALE-Sim v3", href: "https://github.com/scalesim-project/scale-sim-v3" }],
    tail: ", used to cross-check matrix-engine utilisation.",
  },
];

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

function Head({ step, kicker, children }: { step: string; kicker: string; children: React.ReactNode }) {
  return (
    <header className="post-sec__head">
      <p className="post-eyebrow">
        <b>{step}</b> · {kicker}
      </p>
      <h2>{children}</h2>
    </header>
  );
}

export default function Post() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: TITLE,
    description: DESCRIPTION,
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    mainEntityOfPage: URL,
    image: `${URL}/opengraph-image`,
    author: { "@type": "Person", name: "Ben Blaine", url: "https://aercrist.com/about" },
    publisher: {
      "@type": "Organization",
      name: "Aercrist",
      url: "https://aercrist.com",
      logo: { "@type": "ImageObject", url: "https://aercrist.com/press/logos/aercrist-lockup-black.png" },
    },
  };

  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="post-progress" aria-hidden />

      <header className="post-hero band-night">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div aria-hidden className="hero__glow pointer-events-none absolute inset-x-0 top-0" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <div className="container cols post-hero__grid relative">
          <div className="post-hero__text">
            <p className="post-eyebrow">
              Blog · <time dateTime={PUBLISHED}>15 November 2026</time> · 9 minute read
            </p>
            <h1>{TITLE}</h1>
            <p className="lead">
              Baseten&apos;s deepseek-ultrafast serves DeepSeek-V4.1-Flash at 1,740 tokens a second to a single user,
              one of the fastest single-user numbers ever published. We rebuilt it op by op in a calibrated model. About half of
              every step is spent waiting, which means the record has another 2x in it.
            </p>
            <div className="post-byline">
              <Image src="/images/ben-blaine-headshot.png" alt="" width={96} height={96} sizes="48px" />
              <div>
                <p className="post-byline__name">Ben Blaine</p>
                <p className="post-byline__role">Founder, Aercrist</p>
              </div>
            </div>
          </div>
          <div className="post-hero__art">
            <StepSplit
              parts={STEP}
              total={3.3}
              title="One decode step · 4 x GB300 · 3.30 ms"
              note="Step time measured by Baseten. The split is our calibrated model's critical-path attribution."
            />
          </div>
        </div>
      </header>

      <section className="post-stats" aria-label="The numbers this post rests on">
        <div className="container">
          <ul className="post-stats__grid">
            {STATS.map((stat) => (
              <li key={stat.label} className="post-stat">
                <p className="post-stat__value">{stat.value}</p>
                <p className="post-stat__label">{stat.label}</p>
                <p className="post-stat__src">{stat.src}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="workload" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="01" kicker="The workload">
              A record worth studying
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                DeepSeek-V4.1-Flash is a 552B-parameter mixture of experts with FP4 experts, a 196B-parameter Engram
                lookup memory and a five-token speculative draft. Baseten&apos;s{" "}
                <a href="https://github.com/basetenlabs/deepseek-ultrafast" className="link" target="_blank" rel="noopener noreferrer">
                  deepseek-ultrafast
                </a>{" "}
                serves it one request at a time in Rust and CUDA: <b>1,740 tok/s on 4 x GB300</b> and{" "}
                <b>2,060 tok/s on 8 x B300</b>. It is a superb piece of engineering, and it is open.
              </p>
              <p>
                That openness made a rare study possible. We read the engine&apos;s source and the model&apos;s 48
                checkpoint headers, rebuilt every op of a decode step, and calibrated a performance model to
                Baseten&apos;s two step times. Two fitted parameters, two measurements, and a leave-one-out error of
                about 2%. Then we asked where the next 2x comes from.
              </p>
              <p>
                Single-user speed is the number that matters for agents. An agent that thinks for 20,000 tokens
                before it acts waits 11 seconds at 1,740 tok/s, and less than 6 at 3,600.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="time" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="02" kicker="Where the time goes">
              Half the step is waiting
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Batch-1 decode is supposed to be bound by memory bandwidth: read every active weight once, emit a
                token. On 4 x GB300 that part takes about 1.4 ms of the 3.30 ms step. The rest, <b>1.85 ms or 56%</b>,
                is fixed latency: a chain of dependent stages, each waiting for the one before it to finish and hand
                off, plus the all-reduces between GPUs. Across every alternative calibration we tried, that share stays
                between 43% and 62%.
              </p>
              <p>
                The measurements agree. Doubling the GPUs from four to eight halves the bytes each one streams, yet the
                step gets only 22% faster. HBM sits busy for about 37% of the step. The GPUs are not short of
                bandwidth. They are waiting on each other.
              </p>
              <p className="post-pull">
                The next 2x is not in more FLOPs or more HBM. It is in the execution model.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="software" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="03" kicker="Software first">
              2.1x on the same GPUs
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Replace dozens of dependent kernel launches with one persistent, statically ordered program. Hand off
                between stages with flags instead of grid barriers. Stream the next layers&apos; dense weights while
                the current layer&apos;s experts are still in flight. Our model puts that dataflow-style runtime at{" "}
                <b>3,596 tok/s on the same 4 x GB300</b>, 2.1x Baseten&apos;s measured number.
              </p>
              <p>
                Nobody has to buy anything to get there. It is a runtime, and it builds on what deepseek-ultrafast already does
                well: programmatic dependent launch and fused NVLink all-reduces. The biggest single step assumes a stage hand-off near 1 µs, the least certain
                input in the model, and one <code>nsys</code> profile would settle it.
              </p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <Legend items={[{ label: "Along the way" }, { label: "Full dataflow execution", hi: true }]} />
                <p className="post-fig__title">Decode speed, one user</p>
                <p className="post-fig__sub">Tokens a second on 4 chips, each step added to the one above</p>
                <Bars rows={LADDER} max={3656} tip="4rem" />
              </div>
              <figcaption>
                Modelled, except the measured 1,740. The calibrated model puts today&apos;s engine at 1,697.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="silicon" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="04" kicker="Then silicon">
              MDA-1: the same speed at half the energy
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Then we built that execution model into a chip. MDA-1 is a decode ASIC designed around this one model:
                a statically scheduled pipeline, a hardware MoE router and in-fabric all-reduce, at exactly GB300&apos;s
                8 TB/s so the comparison is fair.
              </p>
              <p>
                It reaches <b>3,656 tok/s</b>, 94% of its own bandwidth roofline. Drawing every uncertain input
                together in a Monte Carlo, it lands at 1.6–2.3x Baseten&apos;s measured speed. Against GPUs running the
                same dataflow software it is level on speed, and that is the honest headline: the speed comes from the
                execution model, and silicon is where that execution model is cheapest to run.
              </p>
              <p>
                Cheapest by a wide margin. Against today&apos;s engine, MDA-1 delivers <b>3.9x the tokens per joule</b>{" "}
                and <b>3.2x lower cost per token</b>. Against GPUs running the improved software it still comes out
                1.8x ahead on energy and 1.5x on cost, and it pays back its design cost at about 9,000 chips.
              </p>
            </div>
          </div>

          <figure className="post-fig">
            <div className="post-fig__frame">
              <Legend items={[{ label: "Nvidia GB300" }, { label: "Aercrist MDA-1", hi: true }]} />
              <div className="post-charts">
                <div>
                  <div className="post-chart__head">
                    <p className="post-fig__title">Tokens per joule</p>
                    <p className="post-fig__sub">Higher is better</p>
                  </div>
                  <Bars rows={TOKENS_PER_JOULE} max={1.95} tip="3.5rem" />
                </div>
                <div>
                  <div className="post-chart__head">
                    <p className="post-fig__title">Cost of a million tokens</p>
                    <p className="post-fig__sub">Owned hardware, decode only. Lower is better</p>
                  </div>
                  <Bars rows={COST} max={0.91} tip="3.5rem" />
                </div>
              </div>
            </div>
            <figcaption>
              Modelled, batch 1. GPUs at an assumed $45K each drawing 60% of TDP; MDA-1 at manufacturing cost plus
              $300M of design cost over 20,000 chips; four-year life. Across $25–65K per GPU and 40–100% of TDP, MDA-1
              stays ahead of the improved GPU software on energy (1.2–3.0x) and matches or beats it on cost (0.9–2.1x).
            </figcaption>
          </figure>

          <div className="cols post-sec__grid">
            <div className="post-sec__body post-prose">
              <h3>MDA-1 at a glance</h3>
              <ul className="post-points">
                {SPEC.map((row) => (
                  <li key={row.term}>
                    <span>{row.term}</span>
                    <span>{row.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="field" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="05" kicker="What bandwidth buys">
              Rubin needs the same fix
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Nvidia Rubin brings 19.2 TB/s, 2.4x GB300. With today&apos;s per-stage latency our model gives it only
                35% more speed, because bandwidth is not what the step is waiting on. Remove the waiting and Rubin
                runs at about 6,150 tok/s. MDA-1 built with HBM4 at the same bandwidth lands in the same place, at
                1.9x Rubin&apos;s tokens per joule.
              </p>
            </div>
          </div>

          <figure className="post-fig">
            <div className="post-table-wrap" tabIndex={0} role="region" aria-label="Every platform compared">
              <table className="post-table">
                <caption>
                  Every platform we modelled <small>DeepSeek-V4.1-Flash, batch 1</small>
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Platform</th>
                    <th scope="col">Tok/s, one user</th>
                    <th scope="col">Tokens per joule</th>
                    <th scope="col">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {PLATFORMS.map((row) => (
                    <tr key={row.name} className={row.fresh ? "is-new" : undefined}>
                      <th scope="row">{row.name}</th>
                      <td className="num">{row.speed}</td>
                      <td className="num">{row.tpj}</td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption>
              Speeds marked measured are Baseten&apos;s; all others are modelled, as are all tokens per joule. GPU power
              is an assumed 60% of TDP.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="lessons" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="06" kicker="What else we found">
              Five things the model ruled out
            </Head>
            <div className="post-sec__body post-prose">
              <ul className="post-points">
                {LESSONS.map((point) => (
                  <li key={point.year}>
                    <span>{point.year}</span>
                    <span>
                      <b>{point.name}</b> {point.change}
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                This is the pattern from our{" "}
                <Link href="/blog/four-tpus-one-year-specialised-silicon" className="link">
                  last post on Google&apos;s TPUs
                </Link>
                , down at the scale of one model: once the workload holds still, silicon shaped around it compounds.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="next" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="07" kicker="Open">
              Check our work
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The whole study is open under MIT: the simulator, the hardware configs, every figure and the router
                RTL. <code>make reproduce</code> rebuilds every number on this page in about two minutes. Two rounds of
                adversarial review shaped it, and the limitations page lists every assumption we made.
              </p>
              <p>
                If you run DeepSeek-V4.1 in production, one <code>nsys</code> profile would confirm or correct our
                biggest claim. We would love to compare it against the model.
              </p>
              <p className="post-pull">Every model that matters will run on silicon built for it. This is what that looks like for one.</p>
              <div className="post-actions">
                <a href={REPO} className="btn btn--accent" target="_blank" rel="noopener noreferrer">
                  Read the study
                </a>
                <a href={MAILTO} className="btn">
                  Talk to our team
                  <Arrow />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="sources" className="post-sec post-sec--last">
        <div className="container">
          <div className="cols post-sec__grid">
            <header className="post-sec__head">
              <h2>Sources</h2>
            </header>
            <div className="post-sec__body">
              <ol className="post-sources">
                {SOURCES.map((source) => (
                  <li key={source.links[0]?.href ?? source.label}>
                    {source.label}
                    {source.links.map((link) => (
                      <a key={link.href} href={link.href} className="link" target="_blank" rel="noopener noreferrer">
                        {link.text}
                      </a>
                    ))}
                    {source.tail}
                  </li>
                ))}
              </ol>
              <p className="post-note">
                Measured numbers are Baseten&apos;s, from the deepseek-ultrafast README. Every other number is the
                output of Aercrist&apos;s calibrated performance model, not silicon or a GPU profile. This study is
                independent and is not affiliated with or endorsed by Baseten or DeepSeek-AI.
              </p>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
