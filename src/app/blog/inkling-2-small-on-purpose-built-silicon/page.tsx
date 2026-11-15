import type { Metadata } from "next";
import Image from "next/image";
import { Bars, type BarRow } from "@/components/blog/figures";
import { D } from "./data";
import "../post.css";

/* Every number on this page comes from ./data.ts, which is generated from the study's results
   (Aercrist/inkling2-core-study, tools/export_site_post.py). Chip figures are modeled; GPU figures
   are calibrated to measurements published by others. */

const URL = "https://aercrist.com/blog/inkling-2-small-on-purpose-built-silicon";
const STUDY = "https://github.com/Aercrist/inkling2-core-study";
const TITLE = "We designed a core for Inkling 2 Small";
const DESCRIPTION = `With every weight reloadable on the die, the core runs ${D.speedRange} faster for one user than B300 GPUs and delivers about ${D.tpj} the tokens per joule, in our model. The study is open.`;
const PUBLISHED = "2026-11-15";
const MAILTO = "mailto:partners@aercrist.com?subject=Inkling%202%20Small%20study";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    publishedTime: `${PUBLISHED}T12:00:00.000Z`,
    authors: ["Ben Blaine"],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const STATS = [
  { value: D.speedRange, label: "faster for one user than B300 GPUs", src: "Modeled" },
  { value: `~${D.tpj}`, label: "the tokens per joule at a busy, interactive operating point", src: "Modeled" },
  { value: D.costMedian, label: "decode cost against GPUs at 100 tokens a second per user: on par", src: "Modeled, median" },
  { value: D.vectorsM, label: `vectors through our NVFP4 dot product, ${D.mismatches} mismatches`, src: "Simulated RTL" },
];

const speedBars: BarRow[] = D.speedBars.map((b) => ({ ...b }));
const costBars: BarRow[] = D.costBars.map((b) => ({ ...b }));
const speedMax = Math.max(...speedBars.map((b) => b.value));
const costMax = Math.max(...costBars.map((b) => b.value));

const PAYS = [
  {
    head: "Fast tokens at scale.",
    body: `At 100 tokens a second per user the core matches GPUs on decode cost. Ask for ${D.thresholdTop} and GPUs hold only a few users each: the core is about ${D.thresholdTopGain} cheaper.`,
  },
  {
    head: "Energy.",
    body: `About ${D.tpj} the tokens per joule at a busy, interactive operating point.`,
  },
  {
    head: "Scale.",
    body: `It is a big machine of ${D.dies} dies. Its design cost pays back above about ${D.breakevenT} trillion tokens a day of one model.`,
  },
  {
    head: "Smaller models, less.",
    body: `For smaller models shaped like this one the speed gain narrows, to ${D.ladder8b} at about 8 billion parameters. We predicted the opposite.`,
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
              Blog · <time dateTime={PUBLISHED}>15 November 2026</time> · 7 minute read
            </p>
            <h1>{TITLE}</h1>
            <p className="lead">
              Thinking Machines opened the weights of Inkling 2 Small: {D.checkpointGb} GB of checkpoint, trained in
              NVFP4 from start to finish. We used it to ask the question we care about most: what would silicon built
              for this model deliver? We answered it in the open.
            </p>
            <div className="post-byline">
              <Image src="/images/ben-blaine-headshot.png" alt="" width={96} height={96} sizes="48px" />
              <div>
                <p className="post-byline__name">Ben Blaine</p>
                <p className="post-byline__role">Founder, Aercrist</p>
              </div>
            </div>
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

      <section id="result" className="post-sec post-sec--first">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="01" kicker="The result">
              A core for fast tokens at scale
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We modeled a core that keeps every weight of Inkling 2 Small in reloadable memory on the die, against
                B300 GPUs running today&apos;s best published serving engines. The GPUs get whichever layout suits
                them: {D.gLayoutOneUser} for one user, {D.gLayoutBusy} when busy.
              </p>
              <dl className="readout">
                {D.datasheet.map((row) => (
                  <div key={row.term}>
                    <dt>{row.term}</dt>
                    <dd className="readout__value">{row.value}</dd>
                    <dd className="readout__line">{row.line}</dd>
                  </div>
                ))}
              </dl>
              <p className="post-pull">The faster each user needs their tokens, the bigger the win.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Speed for one user</p>
                <p className="post-fig__sub">Tokens a second, 8K context, the model&apos;s draft on</p>
                <Bars rows={speedBars} max={speedMax} tip="6.5rem" />
              </div>
              <figcaption>
                Modeled. The GPU rows are calibrated to {D.fitPoints} figures published by vLLM and TokenSpeed, to{" "}
                {D.fitRms} RMS.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="gpu" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="02" kicker="The baseline">
              Why a GPU can&apos;t go faster for one user
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A GPU keeps the weights in HBM and the arithmetic on the die, so every token&apos;s weights cross that
                gap: {D.tokenGb} per token for Inkling 2 Small, and about {D.stepGb} per step with the model&apos;s draft
                verifying eight tokens at a time. Today&apos;s engines also issue hundreds of dependent kernel launches
                per step. Arithmetic is {D.arithmeticShare} of the time.
              </p>
              <p>
                Software alone recovers part of that: a compiled dataflow schedule on the same four GPUs is worth{" "}
                {D.softwareGain} for one user. We count it. Past that point you need different hardware.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="design" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="03" kicker="The design">
              Weights that never move
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The core keeps all {D.checkpointGb} GB of the checkpoint in SRAM across {D.dies} dies, each bank beside
                the multipliers that use it. The token&apos;s state moves from layer to layer; the weights stay put. The
                eight full-attention layers share one attention tile with the KV cache in HBM.
              </p>
              <p>
                The weights are reloadable. A new checkpoint, a fine-tune or a customer&apos;s adapter is a load, not a
                tape-out. Fixing the weights in silicon instead would take {D.fixedDesigns} new die designs every time
                the model changes.
              </p>
              <p className="post-pull">Customizable models need customizable silicon.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="block" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="04" kicker="The silicon">
              We built the part that does the math
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Inkling 2 Small&apos;s experts are NVFP4: 4-bit values with a shared 8-bit scale per block of 16. We
                wrote the block-scaled dot product in SystemVerilog, generated from the model&apos;s own config, and
                checked it bit for bit against a reference on real expert weights from the checkpoint:{" "}
                <b>
                  {D.vectors} vectors, {D.mismatches} mismatches
                </b>
                . A request&apos;s result does not depend on what else is in the batch. Placed and routed on an open
                7 nm kit, it closed timing at {D.clockMhz} MHz.
              </p>
              <p>
                It came out larger than we had assumed, and the real numbers went into the model. It also showed that
                fixing a multiplier&apos;s weight saves only {D.laneSavingPct} of its area. Keeping the arithmetic
                reloadable is cheap; the real cost of reloadability is memory.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pays" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="05" kicker="The economics">
              Where it pays
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                On the agentic workload the serving engines publish, prompts are {D.prefillShare} of what GPUs cost per
                output token. With several prompts in flight the core handles them too.
              </p>
              <dl className="readout">
                {D.endToEnd.map((row) => (
                  <div key={row.term}>
                    <dt>{row.term}</dt>
                    <dd className="readout__value">{row.value}</dd>
                    <dd className="readout__line">{row.line}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Decode cost, GPUs over the core</p>
                <p className="post-fig__sub">At the speed every user is promised; above 1x the core is cheaper</p>
                <Bars rows={costBars} max={costMax} tip="4rem" />
              </div>
              <figcaption>
                Modeled, at 32K context. The GPU model is least certain at the top speeds, where each GPU serves only
                a few users.
              </figcaption>
            </figure>
          </div>
          <ul className="cols ways">
            {PAYS.map((item) => (
              <li key={item.head}>
                <h3>{item.head}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="checked" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="06" kicker="The method">
              We tried to break it
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We wrote {D.predictions} numeric predictions down before running any simulation. {D.predictionsInside}{" "}
                landed, and every miss is listed with its reason.
              </p>
              <p>
                Then two fresh reviewers attacked the study and found {D.reviewFindings} problems, among them prefill
                load left out of the GPU fit, a GPU layout we had not tried, and a prefill model that left most of our
                own core idle. We fixed every one we could verify. Our first cost estimate fell from {D.costBefore} to{" "}
                {D.costAfter}, and speed from {D.speedBefore} to {D.speedAfter}.
              </p>
              <p className="post-pull">The numbers on this page are the ones that survived.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="next" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="07" kicker="Next">
              Everything is open
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The simulator, the calibration, the RTL, the predictions, both review logs and every figure regenerate
                with one command.
              </p>
              <p>
                Two measurements would sharpen it more than anything we can model: an expert-routing histogram from
                real traffic, and a GPU power reading while serving a single request. If you have either, or you run
                your own model and want to know what a core would do for it, tell us what you run.
              </p>
              <div className="post-actions">
                <a href={MAILTO} className="btn btn--accent">
                  Tell us what you run
                </a>
                <a href={STUDY} className="btn" target="_blank" rel="noopener noreferrer">
                  Read the study
                  <Arrow />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="notes" className="post-sec post-sec--last">
        <div className="container">
          <div className="cols post-sec__grid">
            <header className="post-sec__head">
              <h2>Notes</h2>
            </header>
            <div className="post-sec__body">
              <p className="post-note">
                This is independent work by Aercrist. It is not affiliated with or endorsed by Thinking Machines Lab.
                Core figures are modeled; GPU figures are calibrated to measurements published by vLLM and TokenSpeed.
                Speed is quoted from the median of our uncertainty analysis to its central case, and every range is the
                5th to 95th percentile. Every number on this page is generated from the study&apos;s results at commit{" "}
                <a href={`${STUDY}/tree/${D.commit}`} className="link" target="_blank" rel="noopener noreferrer">
                  {D.commit}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
