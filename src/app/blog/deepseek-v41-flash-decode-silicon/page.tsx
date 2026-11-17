import type { Metadata } from "next";
import Image from "next/image";
import { Bars, type BarRow } from "@/components/blog/figures";
import { D } from "./data";
import "../post.css";

/* Every number on this page comes from ./data.ts, which is taken from the study's rendered results
   (Aercrist/dsv41-accel-study). Chip and software figures are modeled; figures marked measured are
   the ones Baseten publishes for deepseek-ultrafast. */

const URL = "https://aercrist.com/blog/deepseek-v41-flash-decode-silicon";
const STUDY = "https://github.com/Aercrist/dsv41-accel-study";
const ENGINE = "https://github.com/basetenlabs/deepseek-ultrafast";
const TITLE = "We designed a decode chip for DeepSeek-V4.1-Flash";
const DESCRIPTION = `Half of every decode step is waiting. Take the waiting out and one user gets ${D.chipGain} the speed, at ${D.tpj} the tokens per joule and ${D.cost} lower cost on our chip, in our model. The study is open.`;
const PUBLISHED = "2026-11-17";
const MAILTO = "mailto:partners@aercrist.com?subject=DeepSeek-V4.1-Flash%20study";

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
  { value: D.chipGain, label: "faster for one user than deepseek-ultrafast, measured on four GB300s", src: "Modeled" },
  { value: D.tpj, label: "the tokens per joule of GPUs running the same software", src: "Modeled" },
  { value: D.cost, label: "lower cost per million tokens than GPUs running the same software", src: "Modeled" },
  { value: D.routerMatch, label: "test cases from our router RTL match the reference model", src: "Simulated RTL" },
];

const speedBars: BarRow[] = D.speedBars.map((b) => ({ ...b }));
const ablationBars: BarRow[] = D.ablationBars.map((b) => ({ ...b }));
const costBars: BarRow[] = D.costBars.map((b) => ({ ...b }));
const speedMax = Math.max(...speedBars.map((b) => b.value));
const ablationMax = Math.max(...ablationBars.map((b) => b.value));
const costMax = Math.max(...costBars.map((b) => b.value));

const PAYS = [
  {
    head: "Energy.",
    body: `Four MDA-1 packages draw ${D.chipKw} kW where four GB300s draw ${D.gpuKw} kW, for the same speed: ${D.tpj} the tokens per joule.`,
  },
  {
    head: "Cost.",
    body: `${D.cost} lower cost per million tokens than GPUs running the same software, and cheaper at every batch size we simulated, from 1 to 256.`,
  },
  {
    head: "Scale.",
    body: `A ${D.nre} design pays back at about ${D.breakeven} chips against GPUs running the new software, and ${D.breakevenToday} against today's engine.`,
  },
  {
    head: "The next memory.",
    body: `Respin the chip with HBM4 and it reaches ${D.hbm4TokS} tokens a second for one user, at ${D.hbm4Tpj} tokens per joule.`,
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
              Blog · <time dateTime={PUBLISHED}>17 November 2026</time> · 6 minute read
            </p>
            <h1>{TITLE}</h1>
            <p className="lead">
              Baseten&apos;s deepseek-ultrafast serves DeepSeek-V4.1-Flash, a {D.params}-parameter model, at{" "}
              {D.measuredTokS} tokens a second for one user on four GB300 GPUs. The engine is open, so we rebuilt its
              workload from the source and asked two questions: where does the rest of the time go, and what would a
              chip built for this model deliver? We answered both in the open.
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
              Twice the speed, for 44% less power
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We modeled MDA-1, a decode chip for DeepSeek-V4.1-Flash, against the engine Baseten measured and
                against the best software we can project onto the same GPUs. Four packages against four GB300s, one
                user, the model&apos;s own draft on.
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
              <p className="post-pull">Half the step is waiting. Take the waiting out and the speed doubles.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Speed for one user</p>
                <p className="post-fig__sub">Tokens a second, 2.6K context, the model&apos;s draft on</p>
                <Bars rows={speedBars} max={speedMax} tip="6.5rem" />
              </div>
              <figcaption>
                The two deepseek-ultrafast rows are Baseten&apos;s measurements. The rest are modeled, calibrated to
                those two.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="gpu" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="02" kicker="The baseline">
              Where a decode step goes
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A step takes {D.stepMs} ms on four GB300s. Our model puts {D.fixedMs} ms of it, {D.fixedShare}, into
                fixed latency: {D.stages} dependent kernel stages a step, each exposing about {D.stageUs} µs, plus the
                all-reduces between GPUs. The memory the weights stream from averages {D.hbmAverage} of its peak
                bandwidth. The GPUs spend most of the step waiting for each other.
              </p>
              <p>
                That is why bandwidth alone does not fix it. Rubin brings {D.rubinBandwidth} the memory bandwidth of
                GB300, and with today&apos;s per-stage latency it buys {D.rubinTodayGain} more speed. The waiting has
                to go first.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="software" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="03" kicker="The execution model">
              One program that never stops
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The fix is an execution model. Replace hundreds of dependent kernel launches with one persistent
                program in a fixed order. Hand off between stages with flags. Stream the next layers&apos; weights
                while the current layer&apos;s experts are still in flight.
              </p>
              <p>
                On the same four GB300s that projects {D.softwareTokS} tokens a second for one user, {D.softwareGain}{" "}
                the measured engine: {D.programGain} from the persistent program, {D.flagGain} from flags and{" "}
                {D.prefetchGain} from prefetch. It needs no new hardware. We count it, and we compare our chip against
                it.
              </p>
              <p className="post-pull">There is a 2x in the GPUs already in the rack.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Where the speed comes from</p>
                <p className="post-fig__sub">Tokens a second for one user, each step added to the last</p>
                <Bars rows={ablationBars} max={ablationMax} tip="6.5rem" />
              </div>
              <figcaption>Modeled, four chips. Every step before the last runs on four GB300s.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="design" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="04" kicker="The design">
              A chip built around that program
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                MDA-1 is that execution model in silicon. Each package is two dies and eight HBM3E stacks at 8 TB/s,
                the same bandwidth as a GB300, with 2 PF of FP8 arithmetic, a hardware MoE router and the all-reduce
                built into the fabric. It runs at {D.roofline} of what its memory can deliver.
              </p>
              <p>
                It does one job. Prompts stay on a GPU pool and the chip decodes: an agent turn hands over {D.kvMb} of
                KV cache in {D.kvMs} ms. The weights live in HBM, so a new checkpoint is a load, not a tape-out.
              </p>
              <p>
                On speed it matches the software: {D.chipTokS} tokens a second, {D.chipVsSoftware} the GPUs running
                the same program. It gets there on {D.chipKw} kW instead of {D.gpuKw} kW.
              </p>
              <p className="post-pull">Software sets the speed. Silicon sets what the speed costs.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="block" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="05" kicker="The silicon">
              We built the router
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Every token picks {D.topK} of {D.experts} experts in every layer, and nothing downstream can start
                until it has. We wrote that top-k router in SystemVerilog and checked it against a reference model:{" "}
                <b>{D.routerMatch} test cases match</b>, in {D.routerCycles} cycles, {D.routerNs} ns at 1.5 GHz.
              </p>
              <p>
                We also ran the matrix engine through SCALE-Sim, a cycle-level simulator. It showed our efficiency
                assumption was {D.scaleSimCorrection} optimistic, so we lowered it. The one-user numbers did not move:
                at batch 1 the chip is bound by memory, not arithmetic.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pays" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="06" kicker="The economics">
              Where it pays
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A GPU is built to do everything, and decode uses a fraction of it. MDA-1 carries the memory bandwidth
                of a GB300 and only the arithmetic decode needs, so the same tokens come out for less power and less
                money.
              </p>
              <p>
                It keeps pace with the next generation too. Rubin with the new software reaches {D.rubinSoftwareTokS}{" "}
                tokens a second, {D.rubinSoftwareGain} what Rubin gets from today&apos;s. MDA-1 with the same HBM4
                reaches {D.hbm4TokS}.
              </p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Decode cost per million tokens</p>
                <p className="post-fig__sub">Owned hardware over four years, one user per system; shorter is cheaper</p>
                <Bars rows={costBars} max={costMax} tip="4rem" />
              </div>
              <figcaption>
                Modeled. GPUs at $45,000 each and 60% of rated power; MDA-1 at manufacturing cost plus {D.nre} of
                design cost over 20,000 chips.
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
            <Head step="07" kicker="The method">
              We tried to break it
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We read the workload from the engine&apos;s Rust and CUDA source and the model&apos;s 48 checkpoint
                headers, which reproduce the published parameter counts. We calibrated the simulator to Baseten&apos;s
                two measured step times, refit it under {D.refits} alternative assumptions, and drew every chip
                constant jointly {D.draws} times.
              </p>
              <p>
                Then a reviewer told to find what experts would object to went through the study twice and raised{" "}
                {D.reviewFindings} points. We addressed every one. Our first draft had the chip beating the software on
                speed; with the same physics on both sides it is a match, and the case for silicon became cost and
                energy. We also ran the alternatives on the same simulator: sixteen FPGAs reach {D.fpgaTokS} tokens a
                second, and an on-chip expert cache needs gigabytes to help.
              </p>
              <p className="post-pull">The numbers on this page are the ones that survived.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="next" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="08" kicker="Next">
              Everything is open
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The simulator, the calibration, the router RTL, both rounds of review and every figure regenerate with
                one command.
              </p>
              <p>
                One measurement would sharpen it more than anything we can model: a single profile of the engine on a
                GPU. The study ships a tool that prints our prediction in the engine&apos;s own profile groups, ready
                to compare. If you have that profile, or you run your own model and want to know what a chip would do
                for it, tell us what you run.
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
                This is independent work by Aercrist. It is not affiliated with or endorsed by Baseten or DeepSeek.
                MDA-1 and GPU-software figures are modeled; no chip has been built. Measured figures are quoted from
                the{" "}
                <a href={ENGINE} className="link" target="_blank" rel="noopener noreferrer">
                  deepseek-ultrafast
                </a>{" "}
                README, and the GPU model is calibrated to them. The share of a step that is fixed latency is{" "}
                {D.fixedShareRange} across our refits. Speed ranges are the 5th to 95th percentile of our uncertainty
                analysis; cost and energy ranges span GPU prices of $25,000 to $65,000 and 40% to 100% of rated power.
                Every number on this page is taken from the study&apos;s results at commit{" "}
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
