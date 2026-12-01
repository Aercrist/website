import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import Image from "next/image";
import { Bars, type BarRow } from "@/components/blog/figures";
import { D } from "./data";
import "../post.css";

/* Every number on this page comes from ./data.ts, which is taken from the study's rendered results
   (Aercrist/dsv41-accel-study). Chip and software figures are modeled; figures marked measured are
   the ones Baseten publishes for deepseek-ultrafast. */

const URL = "https://aercrist.com/model-on-chip/studies/deepseek-v41-flash-decode-silicon";
const STUDY = "https://github.com/Aercrist/dsv41-accel-study";
const ENGINE = "https://github.com/basetenlabs/deepseek-ultrafast";
const TITLE = "We designed a decode chip for DeepSeek-V4.1-Flash";
const DESCRIPTION = `Half of each decode step is wait time. Remove the wait time and one user gets ${D.chipGain} the speed. Our chip does this at ${D.tpj} the tokens per joule and ${D.cost} lower cost, in our model. The study is open.`;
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
  { value: D.tpj, label: "the tokens per joule of GPUs that run the same software", src: "Modeled" },
  { value: D.cost, label: "lower cost per million tokens than GPUs that run the same software", src: "Modeled" },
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
    body: `Four MDA-1 packages use ${D.chipKw} kW and four GB300s use ${D.gpuKw} kW for the same speed. That is ${D.tpj} the tokens per joule.`,
  },
  {
    head: "Cost.",
    body: `The cost per million tokens is ${D.cost} lower than for GPUs that run the same software. The chip is cheaper at every batch size we simulated, from 1 to 256.`,
  },
  {
    head: "Scale.",
    body: `A ${D.nre} design recovers its cost at about ${D.breakeven} chips against GPUs that run the new software. Against today's engine, it recovers its cost at ${D.breakevenToday} chips.`,
  },
  {
    head: "The next memory.",
    body: `A respin of the chip with HBM4 reaches ${D.hbm4TokS} tokens a second for one user, at ${D.hbm4Tpj} tokens per joule.`,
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
    <PageFrame tone="night">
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
              Studies · <time dateTime={PUBLISHED}>17 November 2026</time> · 6 minute read
            </p>
            <h1>{TITLE}</h1>
            <p className="lead">
              Baseten&apos;s deepseek-ultrafast serves DeepSeek-V4.1-Flash, a {D.params}-parameter model, at{" "}
              {D.measuredTokS} tokens a second for one user on four GB300 GPUs. The engine is open, so we rebuilt its
              workload from the source. We asked two questions. Where does the rest of the time go? What does a chip
              built for this model deliver? The answers and the study are open.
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
              Twice the speed, for 44% less power
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We modeled MDA-1, a decode chip for DeepSeek-V4.1-Flash. We compared it with the engine that Baseten
                measured and with the best software that we can project for the same GPUs. The comparison is four
                packages against four GB300s, for one user, with the model&apos;s draft on.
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
              <p className="post-pull">Half of the step is wait time. Remove the wait time and the speed doubles.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Speed for one user</p>
                <p className="post-fig__sub">Tokens a second, 2.6K context, the model&apos;s draft on</p>
                <Bars rows={speedBars} max={speedMax} tip="6.5rem" />
              </div>
              <figcaption>
                The two deepseek-ultrafast rows are Baseten&apos;s measurements. The other rows are modeled and
                calibrated to those two.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="gpu" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="02" kicker="The baseline">
              Where the time of a decode step goes
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A step takes {D.stepMs} ms on four GB300s. Our model puts {D.fixedMs} ms of it, {D.fixedShare}, into
                fixed latency. A step has {D.stages} dependent kernel stages, and each stage exposes about {D.stageUs} µs.
                The all-reduces between GPUs add to the fixed latency. The memory that supplies the weights
                averages {D.hbmAverage} of its peak bandwidth. For most of the step, the GPUs wait for each other.
              </p>
              <p>
                Thus more bandwidth alone does not solve the problem. Rubin has {D.rubinBandwidth} the memory bandwidth
                of GB300. With today&apos;s per-stage latency, that bandwidth gives {D.rubinTodayGain} more speed. The
                wait time must go first.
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
                The solution is an execution model. One persistent program in a fixed order replaces hundreds of
                dependent kernel launches. Flags do the hand-offs between stages. The program streams the weights of
                the next layers while the experts of the current layer still run.
              </p>
              <p>
                On the same four GB300s, the model projects {D.softwareTokS} tokens a second for one user. That is{" "}
                {D.softwareGain} the measured engine. The persistent program adds {D.programGain}, flags add{" "}
                {D.flagGain} and prefetch adds {D.prefetchGain}. The execution model needs no new hardware. We count
                it, and we compare our chip with it.
              </p>
              <p className="post-pull">The GPUs that are in the rack now can give 2x.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Where the speed comes from</p>
                <p className="post-fig__sub">Tokens a second for one user, each step added to the step before</p>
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
              A chip built for that program
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                MDA-1 is that execution model in silicon. Each package has two dies and eight HBM3E stacks at 8 TB/s,
                the same bandwidth as a GB300. Each package also has 2 PF of FP8 arithmetic, a hardware MoE router and
                an all-reduce in the fabric. It runs at {D.roofline} of what its memory can supply.
              </p>
              <p>
                It does one job. Prompts stay on a GPU pool and the chip decodes. For an agent turn, the pool hands
                over {D.kvMb} of KV cache in {D.kvMs} ms. The weights are in HBM, so a new checkpoint is a load, not a
                tape-out.
              </p>
              <p>
                Its speed matches the software: {D.chipTokS} tokens a second, {D.chipVsSoftware} the GPUs that run the
                same program. It uses {D.chipKw} kW, and the GPUs use {D.gpuKw} kW.
              </p>
              <p className="post-pull">Software sets the speed. Silicon sets the cost of the speed.</p>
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
                Each token picks {D.topK} of {D.experts} experts in each layer, and no later stage can start before
                that. We wrote that top-k router in SystemVerilog and checked it against a reference model.{" "}
                <b>{D.routerMatch} test cases match</b>. The router takes {D.routerCycles} cycles, which is{" "}
                {D.routerNs} ns at 1.5 GHz.
              </p>
              <p>
                We also ran the matrix engine in SCALE-Sim, a cycle-level simulator. It showed that our efficiency
                assumption was {D.scaleSimCorrection} optimistic, so we decreased it. The one-user numbers did not
                change. At batch 1, memory limits the chip, not arithmetic.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pays" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="06" kicker="The economics">
              Where the gains are
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                A GPU is built to do all tasks, and decode uses a small part of it. MDA-1 has the memory bandwidth of
                a GB300 and only the arithmetic that decode needs. Thus the same tokens need less power and less
                money.
              </p>
              <p>
                MDA-1 also matches the next generation. Rubin with the new software reaches {D.rubinSoftwareTokS}{" "}
                tokens a second, {D.rubinSoftwareGain} the speed that Rubin gets from today&apos;s software. MDA-1 with
                the same HBM4 reaches {D.hbm4TokS}.
              </p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Decode cost per million tokens</p>
                <p className="post-fig__sub">Owned hardware for four years, one user per system. A shorter bar is cheaper.</p>
                <Bars rows={costBars} max={costMax} tip="4rem" />
              </div>
              <figcaption>
                Modeled. GPUs at $45,000 each and 60% of rated power. MDA-1 at manufacturing cost plus {D.nre} of
                design cost divided across 20,000 chips.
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
              We tried to prove it wrong
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                We read the workload from the Rust and CUDA source of the engine and from the 48 checkpoint headers
                of the model. The headers reproduce the published parameter counts. We calibrated the simulator to the
                two step times that Baseten measured. We refit it with {D.refits} alternative assumptions, and we drew
                all chip constants jointly {D.draws} times.
              </p>
              <p>
                Then a reviewer examined the study two times and looked for the objections that experts can make. The
                reviewer raised {D.reviewFindings} points, and we addressed each one. In our first draft, the chip was
                faster than the software. With the same physics on the two sides, the speeds match, and the case for
                silicon became cost and energy. We also ran the alternatives on the same simulator. Sixteen FPGAs
                reach {D.fpgaTokS} tokens a second, and an on-chip expert cache needs gigabytes to help.
              </p>
              <p className="post-pull">The numbers on this page are the ones that passed these checks.</p>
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
                One measurement will improve the study more than any result that we can model: one profile of the
                engine on a GPU. The study includes a tool that prints our prediction in the profile groups of the
                engine, ready for comparison. If you have that profile, tell us. If you run your own model and want
                to know what a chip can do for it, tell us what you run.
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
                The MDA-1 figures and the GPU-software figures are modeled. No chip exists. The measured figures come
                from the{" "}
                <a href={ENGINE} className="link" target="_blank" rel="noopener noreferrer">
                  deepseek-ultrafast
                </a>{" "}
                README, and we calibrated the GPU model to them.
              </p>
              <p className="post-note">
                Across our refits, fixed latency is {D.fixedShareRange} of a step. Speed ranges are the 5th to 95th
                percentile of our uncertainty analysis. Cost and energy ranges cover GPU prices of $25,000 to $65,000
                and 40% to 100% of rated power. Each number on this page comes from the results of the study at
                commit{" "}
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
    </PageFrame>
  );
}
