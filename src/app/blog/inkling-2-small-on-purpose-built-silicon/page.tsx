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
const DESCRIPTION = `The core keeps every weight reloadable on the die. In our model, it runs ${D.speedRange} faster for one user than B300 GPUs and gives about ${D.tpj} the tokens per joule. The study is open.`;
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
  { value: D.costMedian, label: "decode cost against GPUs at 100 tokens a second per user: equal", src: "Modeled, median" },
  { value: D.vectorsM, label: `vectors through our NVFP4 dot product, ${D.mismatches} mismatches`, src: "Simulated RTL" },
];

const speedBars: BarRow[] = D.speedBars.map((b) => ({ ...b }));
const costBars: BarRow[] = D.costBars.map((b) => ({ ...b }));
const speedMax = Math.max(...speedBars.map((b) => b.value));
const costMax = Math.max(...costBars.map((b) => b.value));

const PAYS = [
  {
    head: "Fast tokens at scale.",
    body: `At 100 tokens a second per user, the decode cost of the core is equal to that of GPUs. At ${D.thresholdTop} tokens a second, each GPU serves only a few users, and the core is about ${D.thresholdTopGain} cheaper.`,
  },
  {
    head: "Energy.",
    body: `The core gives about ${D.tpj} the tokens per joule at a busy, interactive operating point.`,
  },
  {
    head: "Scale.",
    body: `It is a large machine of ${D.dies} dies. It recovers its design cost above about ${D.breakevenT} trillion tokens a day of one model.`,
  },
  {
    head: "Smaller models, smaller gain.",
    body: `For smaller models with the same shape as this one, the speed gain decreases, to ${D.ladder8b} at about 8 billion parameters. We predicted the opposite.`,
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
              Thinking Machines opened the weights of Inkling 2 Small. The checkpoint is {D.checkpointGb} GB, and
              Thinking Machines trained the model in NVFP4 from start to finish. We used it to answer our most
              important question. What does silicon built for this model deliver? The answer and the study are open.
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

      <section className="post-stats" aria-label="The main numbers of this post">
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
                We modeled a core that keeps every weight of Inkling 2 Small in reloadable memory on the die. We
                compared it with B300 GPUs that run the best published serving engines of today. The GPUs get the
                layout that is best for them: {D.gLayoutOneUser} for one user, {D.gLayoutBusy} when busy.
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
              <p className="post-pull">The faster each user needs tokens, the larger the gain.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Speed for one user</p>
                <p className="post-fig__sub">Tokens a second, 8K context, the model&apos;s draft on</p>
                <Bars rows={speedBars} max={speedMax} tip="6.5rem" />
              </div>
              <figcaption>
                Modeled. We calibrated the GPU rows to {D.fitPoints} figures that vLLM and TokenSpeed published, to{" "}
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
              Why a GPU cannot go faster for one user
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A GPU keeps the weights in HBM and the arithmetic on the die. Thus the weights for each token must
                move from HBM to the die. For Inkling 2 Small, that is {D.tokenGb} per token. It is about {D.stepGb} per
                step when the model&apos;s draft verifies eight tokens at a time. Today&apos;s engines also issue
                hundreds of dependent kernel launches per step. Arithmetic is {D.arithmeticShare} of the time.
              </p>
              <p>
                Software alone recovers a part of that time. A compiled dataflow schedule on the same four GPUs gives{" "}
                {D.softwareGain} for one user. We count it. More speed than that needs different hardware.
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
                The core keeps all {D.checkpointGb} GB of the checkpoint in SRAM across {D.dies} dies. Each bank is
                adjacent to the multipliers that use it. The state of the token moves from layer to layer, and the
                weights stay where they are. The eight full-attention layers share one attention tile, with the KV
                cache in HBM.
              </p>
              <p>
                The weights are reloadable. A new checkpoint, a fine-tune or the adapter of a customer is a load, not
                a tape-out. Weights fixed in silicon need {D.fixedDesigns} new die designs each time the model
                changes.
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
                The experts of Inkling 2 Small are NVFP4: 4-bit values with a shared 8-bit scale per block of 16. We
                wrote the block-scaled dot product in SystemVerilog and generated it from the model&apos;s own config.
                We checked it bit for bit against a reference, on real expert weights from the checkpoint. The result
                was{" "}
                <b>
                  {D.vectors} vectors, {D.mismatches} mismatches
                </b>
                . The result of a request does not depend on the other requests in the batch. We placed and routed
                the design on an open 7 nm kit, and it closed timing at {D.clockMhz} MHz.
              </p>
              <p>
                It was larger than we assumed, and we put the real numbers into the model. It also showed that a fixed
                multiplier weight saves only {D.laneSavingPct} of the multiplier area. Reloadable arithmetic is cheap.
                The real cost of reloadability is memory.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pays" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="05" kicker="The economics">
              Where the gains are
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                On the agentic workload that the serving engines publish, prompts are {D.prefillShare} of the GPU cost
                per output token. When there are several prompts at the same time, the core also handles them.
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
                <p className="post-fig__title">Decode cost, GPUs divided by the core</p>
                <p className="post-fig__sub">At the speed promised to each user. Above 1x, the core is cheaper.</p>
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
              We tried to prove it wrong
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We wrote down {D.predictions} numeric predictions before we ran a simulation. Of these,{" "}
                {D.predictionsInside} were in the predicted range, and we list each miss with its reason.
              </p>
              <p>
                Then two new reviewers looked for faults in the study and found {D.reviewFindings} problems. For
                example, the GPU fit did not include prefill load. There was a GPU layout that we did not try. Our
                prefill model left most of our own core idle. We corrected each problem that we were able to verify.
                Our first cost estimate decreased from {D.costBefore} to {D.costAfter}, and speed decreased from{" "}
                {D.speedBefore} to {D.speedAfter}.
              </p>
              <p className="post-pull">The numbers on this page are the ones that passed these checks.</p>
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
                Two measurements will improve the study more than any result that we can model. The first is an
                expert-routing histogram from real traffic. The second is a GPU power reading while the GPU serves one
                request. If you have one of them, tell us. If you run your own model and want to know what a core can
                do for it, tell us what you run.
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
                The core figures are modeled, and we calibrated the GPU figures to measurements that vLLM and
                TokenSpeed published. We give speed as a range from the median of our uncertainty analysis to its
                central case. Each range is the 5th to 95th percentile. A script generates each number on this page
                from the results of the study at commit{" "}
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
