import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import Image from "next/image";
import { Spectrum } from "@/components/blog/Spectrum";
import {
  Bars,
  HeroPackages,
  Legend,
  LogDots,
  PackageGlyph,
  type BarRow,
  type DotRow,
  Photos,
  type PackageKind,
  type Photo,
} from "@/components/blog/figures";
import "../post.css";

const URL = "https://aercrist.com/model-on-chip/studies/four-tpus-one-year-specialised-silicon";
const TITLE = "Four TPUs in one year: Google just showed where AI silicon is going";
const DESCRIPTION =
  "Google's TPU 8tx and 8i Max make the case: the closer silicon gets to the workload, the cheaper every token. Here is where that road ends.";
const PUBLISHED = "2026-11-09";
const MAILTO = "mailto:partners@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "Four TPUs in one year: where AI silicon is going",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    publishedTime: `${PUBLISHED}T19:00:00.000Z`,
    authors: ["Ben Blaine"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/* Every figure below is quoted from the source named beside it in SOURCES. */

const STATS = [
  { value: "4", label: "TPU systems in one generation, inside one year", src: "Google" },
  { value: "~30x", label: "more performance per watt, from TPU v2 to Ironwood", src: "Jouppi et al., 2026" },
  { value: "19%", label: "lower cost per million tokens than Nvidia B200, at matched precision", src: "SemiAnalysis" },
  { value: "74%", label: "of Google's training workload is now Transformers", src: "Jouppi et al., 2026" },
];

const SYSTEMS: {
  kind: PackageKind;
  name: string;
  role: string;
  when: string;
  fresh?: boolean;
  rows: { term: string; detail: string }[];
  line: string;
}[] = [
  {
    kind: "8t",
    name: "TPU 8t",
    role: "Training",
    when: "Apr 2026",
    rows: [
      { term: "Memory", detail: "216 GB HBM, 128 MB SRAM" },
      { term: "Peak compute", detail: "12.6 PF at 4-bit" },
      { term: "Scale", detail: "9,600 to a superpod" },
    ],
    line: "Up to 2.7x the training performance per dollar of Ironwood.",
  },
  {
    kind: "8i",
    name: "TPU 8i",
    role: "Reasoning",
    when: "Apr 2026",
    rows: [
      { term: "Memory", detail: "288 GB HBM, 384 MB SRAM" },
      { term: "Peak compute", detail: "10.1 PF at 4-bit" },
      { term: "Network", detail: "Boardfly, 7 hops at most" },
    ],
    line: "80% better inference performance per dollar than Ironwood.",
  },
  {
    kind: "8tx",
    name: "TPU 8tx",
    role: "Confidential inference",
    when: "New",
    fresh: true,
    rows: [
      { term: "Silicon", detail: "The same as TPU 8t" },
      { term: "Security", detail: "In the hardware: data and weights stay protected in use" },
      { term: "Network", detail: "Boardfly, borrowed from TPU 8i" },
    ],
    line: "Up to 2x lower latency than TPU 8t.",
  },
  {
    kind: "8imax",
    name: "TPU 8i Max",
    role: "Long context",
    when: "New",
    fresh: true,
    rows: [
      { term: "Silicon", detail: "Two TPU 8i dies on one package" },
      { term: "Against TPU 8i", detail: "Double the compute, SRAM and HBM bandwidth" },
      { term: "Density", detail: "Twice the silicon in the same rack" },
    ],
    line: "Built for million-token contexts.",
  },
];

const GOOGLE_FAMILY: Photo[] = [
  {
    src: "https://storage.googleapis.com/gweb-uniblog-publish-prod/images/8th-Gen-range_samesize.width-1200.format-webp.webp",
    alt: "Google's four eighth-generation TPU systems side by side: TPU 8t, TPU 8i, TPU 8tx and TPU 8i Max",
    caption: "The eighth-generation family: TPU 8t, TPU 8i, TPU 8tx and TPU 8i Max.",
    credit: "Google",
    fit: "contain",
  },
];

const FIELD_PHOTOS: Photo[] = [
  {
    src: "https://iprsoftwaremedia.com/219/files/202603/69b832203d63321ac974de07_nvidia-vera-rubin-family/nvidia-vera-rubin-family_cf4c7c80-39ba-4150-8523-e33b7b9d4031-prv.jpg",
    alt: "The Nvidia Vera Rubin platform hardware",
    caption: "Nvidia Vera Rubin, now in full production.",
    credit: "NVIDIA",
    fit: "contain",
  },
  {
    src: "https://iprsoftwaremedia.com/219/files/202603/69b83c0e3d6332288a74de14_nvidia-groq3-lpx-rack/nvidia-groq3-lpx-rack_e7ae19fb-d32c-4929-8087-8802cdc3ee67-prv.jpg",
    alt: "The Nvidia Groq 3 LPX inference rack",
    caption: "Nvidia Groq 3 LPX, a rack built for interactive inference.",
    credit: "NVIDIA",
  },
  {
    src: "https://newsroom.amd.com/images/gallery/fullsize/2026/07/49200b0b-faac-4540-a907-997c0c86bb6b.jpg",
    alt: "The AMD Helios rack-scale system",
    caption: "AMD Helios: 72 Instinct MI455X accelerators in one rack.",
    credit: "AMD",
  },
  {
    src: "https://msftstories.thesourcemediaassets.com/sites/740/2026/01/Maia200-chip.png",
    alt: "The Microsoft Maia 200 accelerator package",
    caption: "Microsoft Maia 200, designed for inference from the start.",
    credit: "Microsoft",
    fit: "contain",
  },
];

const END_PHOTOS: Photo[] = [
  {
    src: "https://storage.googleapis.com/gweb-uniblog-publish-prod/images/TPU-8tx_and_8i-Max.width-1300.png",
    alt: "Google's TPU 8tx and TPU 8i Max hardware",
    caption: "Role-specific: TPU 8tx and TPU 8i Max, built around existing silicon in months.",
    credit: "Google",
  },
  {
    src: "https://taalas.com/h-content/uploads/2026/02/Taalas-HC1.png",
    alt: "The Taalas HC1 card, which carries Llama 3.1 8B in its silicon",
    caption: "Model-specific: Taalas HC1, with Llama 3.1 8B built into the silicon.",
    credit: "Taalas",
    fit: "contain",
  },
];

const PER_WATT: BarRow[] = [
  { name: "TPU v2", sub: "2017", value: 1, label: "1x" },
  { name: "TPU v3", sub: "2018", value: 1.8, label: "1.8x" },
  { name: "TPU v4", sub: "2021", value: 4.9, label: "4.9x" },
  { name: "TPU v5p", sub: "2023", value: 5.2, label: "5.2x" },
  { name: "Ironwood", sub: "2025", value: 29.3, label: "29.3x", hi: true },
];

const GENERATIONS: {
  name: string;
  year: string;
  job: string;
  memory: string;
  peak: string;
  pod: string;
  fresh?: boolean;
}[] = [
  { name: "TPU v1", year: "2015", job: "Inference", memory: "8 GiB DDR3", peak: "92 TOPS", pod: "–" },
  { name: "TPU v2", year: "2017", job: "Training and inference", memory: "16 GiB HBM", peak: "46 TFLOPS", pod: "256" },
  { name: "TPU v3", year: "2018", job: "Training and inference", memory: "32 GiB HBM", peak: "123 TFLOPS", pod: "1,024" },
  { name: "TPU v4", year: "2021", job: "Training and inference", memory: "32 GiB HBM", peak: "275 TFLOPS", pod: "4,096" },
  { name: "TPU v5p", year: "2023", job: "Training", memory: "96 GiB HBM", peak: "459 TFLOPS", pod: "8,960" },
  { name: "Trillium", year: "2024", job: "Training and inference", memory: "32 GB HBM", peak: "918 TFLOPS", pod: "256" },
  { name: "Ironwood", year: "2025", job: "Inference first", memory: "192 GiB HBM", peak: "4,614 TFLOPS", pod: "9,216" },
  { name: "TPU 8t", year: "2026", job: "Training", memory: "216 GB HBM", peak: "12,600 TFLOPS", pod: "9,600", fresh: true },
  { name: "TPU 8i", year: "2026", job: "Reasoning", memory: "288 GB HBM", peak: "10,100 TFLOPS", pod: "1,152", fresh: true },
];

const POINTS = [
  { year: "2017", name: "TPU v2", change: "Training arrives, with high-bandwidth memory beside the compute." },
  { year: "2018", name: "TPU v3", change: "Liquid cooling. Google has trained on liquid-cooled TPUs ever since." },
  { year: "2021", name: "TPU v4", change: "Optical switches between racks, so a pod can be rewired around a failure." },
  { year: "2025", name: "Ironwood", change: "8-bit floating point, and 192 GiB of memory on every accelerator." },
  { year: "2026", name: "Generation eight", change: "One design becomes four systems, each built for one job." },
];

const FIELD: {
  name: string;
  job: string;
  memory: string;
  peak: string;
  when: string;
  fresh?: boolean;
}[] = [
  { name: "Google TPU 8i", job: "Low-latency inference", memory: "288 GB", peak: "10.1 PF, 4-bit", when: "Apr 2026", fresh: true },
  { name: "Google TPU 8t", job: "Training", memory: "216 GB", peak: "12.6 PF, 4-bit", when: "Apr 2026", fresh: true },
  { name: "Nvidia Blackwell Ultra", job: "Training and inference", memory: "288 GB", peak: "15 PF, 4-bit", when: "Mar 2025" },
  { name: "Nvidia Rubin", job: "Training and inference", memory: "288 GB", peak: "50 PF, 4-bit inference", when: "Jan 2026" },
  { name: "AMD Instinct MI455X", job: "Training and inference", memory: "432 GB", peak: "About 40 PF, 4-bit", when: "Jan 2026" },
  { name: "Microsoft Maia 200", job: "Inference", memory: "216 GB", peak: "Over 10 PF, 4-bit", when: "Jan 2026" },
  { name: "AWS Trainium3", job: "Training and inference", memory: "144 GB", peak: "2.5 PF, 8-bit", when: "Dec 2025" },
];

const MAKERS = [
  {
    name: "Nvidia",
    body: "Vera Rubin is in full production, with racks running at CoreWeave, Google Cloud, Microsoft Azure, Oracle and Nebius. Nvidia now also ships Groq 3 LPX, an accelerator for interactive inference built on technology it licensed from Groq. The leader in general-purpose GPUs sells a machine for one job.",
  },
  {
    name: "AMD",
    body: "The Helios rack holds 72 MI455X accelerators. OpenAI and Meta have each committed to 6 gigawatts of AMD capacity, and Meta's runs on a custom version of the silicon.",
  },
  {
    name: "AWS",
    body: "Trainium3 puts 144 accelerators into one UltraServer, with up to 4.4 times the compute of the generation before. Trainium4 is in development.",
  },
  {
    name: "Microsoft",
    body: "Maia 200 was designed for inference from the start. Microsoft says it gives 30% better performance per dollar than its existing systems.",
  },
  {
    name: "OpenAI",
    body: "Co-developing 10 gigawatts of its own accelerators with Broadcom, with racks going in from late 2026 to the end of 2029.",
  },
  {
    name: "Anthropic",
    body: "Signed for as many as a million TPUs in October 2025, with well over a gigawatt due online in 2026. In April it added multiple gigawatts of next-generation TPU capacity from 2027.",
  },
];

const COST: BarRow[] = [
  { name: "Google TPU v7", sub: "Ironwood", value: 0.181, label: "$0.181", hi: true },
  { name: "Nvidia B200", sub: "Blackwell", value: 0.222, label: "$0.222" },
  { name: "Nvidia B300", sub: "Blackwell Ultra", value: 0.276, label: "$0.276" },
];

const PER_DOLLAR: BarRow[] = [
  { name: "Google TPU v7", sub: "8-bit", value: 102.4, label: "102.4", hi: true },
  { name: "Nvidia GB300", sub: "8-bit", value: 55.5, label: "55.5" },
  { name: "Nvidia GB300", sub: "4-bit", value: 188.1, label: "188.1" },
];

const FORCES = [
  { term: "Data-centre electricity, 2024", value: "415 TWh", line: "About 1.5% of the world's supply. IEA." },
  { term: "Growth in data-centre demand, 2025", value: "17%", line: "Against 3% for electricity as a whole. IEA." },
  { term: "Nvidia data-centre revenue", value: "$89.0B", line: "One quarter, to 26 July 2026." },
  { term: "Nvidia gross margin outlook", value: "74%", line: "Company guidance for the quarter that followed." },
];

const ENERGY: DotRow[] = [
  { name: "8-bit add", value: 0.03, label: "0.03 pJ" },
  { name: "8-bit multiply", value: 0.2, label: "0.2 pJ" },
  { name: "32-bit float multiply", value: 3.7, label: "3.7 pJ" },
  { name: "32-bit read, on-die", sub: "8 KB SRAM", value: 5, label: "5 pJ", hi: true },
  { name: "32-bit read, DRAM", sub: "Off the die", value: 640, label: "640 pJ", hi: true },
];

const ENERGY_TICKS = [
  { value: 0.01, label: "0.01" },
  { value: 0.1, label: "0.1" },
  { value: 1, label: "1" },
  { value: 10, label: "10" },
  { value: 100, label: "100" },
  { value: 1000, label: "1,000" },
];

const TAKEAWAYS = [
  {
    head: "Benchmark in your own units.",
    body: "Measure tokens per dollar and tokens per megawatt at your speed target and your context length. Peak compute tells you little.",
  },
  {
    head: "Decide what holds still.",
    body: "Some parts of your model change every month. Others, such as its architecture, its precision and its context budget, hold for years. Whatever holds still can be set in silicon.",
  },
  {
    head: "Count the bytes.",
    body: "Data movement dominates the energy bill. Every weight that sits beside the circuit that uses it is energy you stop paying for.",
  },
  {
    head: "Treat power as the budget.",
    body: "Your growth is capped in megawatts. Ten times the tokens per watt is ten times the product from the same grid connection.",
  },
];

const SOURCES: { label: string; links: { text: string; href: string }[]; tail?: string }[] = [
  {
    label: "Google, ",
    links: [
      {
        text: "Our newest TPUs: 8tx and 8i Max",
        href: "https://blog.google/innovation-and-ai/infrastructure-and-cloud/global-network/tpu-8i-max-and-8tx/",
      },
    ],
    tail: ", 9 November 2026.",
  },
  {
    label: "Google, ",
    links: [
      {
        text: "the eighth-generation TPU announcement",
        href: "https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/eighth-generation-tpu-agentic-era/",
      },
    ],
    tail: ", 22 April 2026.",
  },
  {
    label: "Google Cloud, ",
    links: [
      {
        text: "TPU 8t and TPU 8i technical deep dive",
        href: "https://cloud.google.com/blog/products/compute/tpu-8t-and-tpu-8i-technical-deep-dive",
      },
    ],
    tail: ".",
  },
  {
    label: "Jouppi, Lakshmanamurthy, Young and Patterson, ",
    links: [
      { text: "Google's Training Supercomputers from TPU v2 to Ironwood", href: "https://arxiv.org/abs/2606.15870" },
    ],
    tail: ", IEEE Micro, 2026.",
  },
  {
    label: "SemiAnalysis, ",
    links: [{ text: "TPU results on InferenceX", href: "https://newsletter.semianalysis.com/p/tpu-inferencex-full-steam" }],
    tail: ", 7 September 2026.",
  },
  {
    label: "SemiAnalysis, ",
    links: [
      {
        text: "TPU v7 against GB300 NVL72 on AgentX",
        href: "https://inferencex.semianalysis.com/hardware/tpu-v7-ironwood-vs-gb300-nvl72-agentx-results",
      },
    ],
    tail: ", 19 October 2026.",
  },
  {
    label: "Nvidia, ",
    links: [
      {
        text: "results for the second quarter of fiscal 2027",
        href: "https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000073/q2fy27pr.htm",
      },
    ],
    tail: ", 26 August 2026.",
  },
  {
    label: "OpenAI and Broadcom, ",
    links: [
      {
        text: "strategic collaboration",
        href: "https://openai.com/index/openai-and-broadcom-announce-strategic-collaboration/",
      },
    ],
    tail: ", 13 October 2025.",
  },
  {
    label: "Anthropic, TPU agreements of ",
    links: [
      {
        text: "October 2025",
        href: "https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services",
      },
      { text: "April 2026", href: "https://www.anthropic.com/news/google-broadcom-partnership-compute" },
    ],
    tail: ".",
  },
  {
    label: "AWS, ",
    links: [
      {
        text: "Trainium3 UltraServers",
        href: "https://www.aboutamazon.com/news/aws/trainium-3-ultraserver-faster-ai-training-lower-cost",
      },
    ],
    tail: ", 2 December 2025.",
  },
  {
    label: "Microsoft, ",
    links: [{ text: "Maia 200", href: "https://news.microsoft.com/maia-200/" }],
    tail: ", January 2026.",
  },
  {
    label: "AMD, announcements on Helios and Instinct MI455X (January 2026), OpenAI (October 2025) and Meta (February 2026), and its ",
    links: [
      {
        text: "agreement to acquire Taalas",
        href: "https://ir.amd.com/news-events/press-releases/detail/1296/amd-acquires-taalas-to-advance-compute-solutions-for-rapidly",
      },
    ],
    tail: ", 6 August 2026.",
  },
  {
    label: "The Next Web, ",
    links: [
      {
        text: "Etched raises $700M at a $21B valuation led by Jane Street",
        href: "https://thenextweb.com/news/etched-700m-series-d-21-billion-jane-street",
      },
    ],
    tail: ", 18 August 2026.",
  },
  {
    label: "Taalas, ",
    links: [{ text: "HC1", href: "https://taalas.com/products/" }],
    tail: ". The speed figure is Taalas's own measurement.",
  },
  {
    label: "International Energy Agency, ",
    links: [
      { text: "Energy and AI", href: "https://www.iea.org/reports/energy-and-ai" },
      {
        text: "Key Questions on Energy and AI",
        href: "https://www.iea.org/news/data-centre-electricity-use-surged-in-2025-even-with-tightening-bottlenecks-driving-a-scramble-for-solutions",
      },
    ],
    tail: ".",
  },
  {
    label: "Mark Horowitz, ",
    links: [
      {
        text: "Computing's energy problem (and what we can do about it)",
        href: "https://doi.org/10.1109/ISSCC.2014.6757323",
      },
    ],
    tail: ", ISSCC 2014. Figures are for a 45 nm process.",
  },
  { label: "Bitmain, Antminer S21 specification: 17.5 joules per terahash.", links: [] },
  {
    label: "Photographs are the makers' own press images, credited where they appear: Google, NVIDIA, AMD, Microsoft and Taalas.",
    links: [],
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
              Studies · <time dateTime={PUBLISHED}>9 November 2026</time> · 12 minute read
            </p>
            <h1>{TITLE}</h1>
            <p className="lead">
              Google&apos;s eighth TPU generation now comes as four systems, each built for one job. Set that against
              eight generations of TPU and every serious rival, and one pattern holds: the closer silicon sits to the
              workload, the cheaper each token gets. That road ends at silicon built around a single model.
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
            <HeroPackages />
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

      <section id="announcement" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="01" kicker="The announcement">
              What Google announced
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                On 9 November Google added two systems to its eighth-generation TPU family: <b>TPU 8tx</b> and{" "}
                <b>TPU 8i Max</b>. They join the TPU 8t and TPU 8i that launched in April. That makes four TPU systems
                in a single year, which Google has not done before.
              </p>
              <p>
                TPU 8tx is for regulated companies that want to fine-tune, distil and run agents on private data
                without moving it between clusters. It keeps data and model weights protected while they are in use,
                and Google says it gives up almost no performance to do it.
              </p>
              <p>
                TPU 8i Max is for the memory wall. When dozens of agents work across a whole codebase at once, memory
                bandwidth runs out before compute does. So Google put two TPU 8i dies on one package and doubled the
                memory bandwidth with them.
              </p>
            </div>
          </div>

          <div className="post-fig">
            <Photos photos={GOOGLE_FAMILY} wide />
          </div>

          <figure className="post-fig">
            <ul className="post-systems">
              {SYSTEMS.map((system) => (
                <li key={system.kind}>
                  <article className={system.fresh ? "post-system post-system--new" : "post-system"}>
                    <div className="post-system__top">
                      <div className="post-system__glyph">
                        <PackageGlyph kind={system.kind} />
                      </div>
                      <span className={system.fresh ? "post-chip post-chip--new" : "post-chip"}>{system.when}</span>
                    </div>
                    <h3>{system.name}</h3>
                    <p className="post-eyebrow post-system__role">{system.role}</p>
                    <dl>
                      {system.rows.map((row) => (
                        <div key={row.term}>
                          <dt>{row.term}</dt>
                          <dd>{row.detail}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="post-system__line">{system.line}</p>
                  </article>
                </li>
              ))}
            </ul>
            <figcaption>
              The eighth-generation TPU family. Figures are Google&apos;s. PF is petaFLOPS at peak, HBM is
              high-bandwidth memory, and SRAM is the memory on the die itself.
            </figcaption>
          </figure>

          <div className="cols post-sec__grid">
            <div className="post-sec__body post-prose">
              <p>
                The specifications are good. The bigger news is a distinction Google drew. New silicon takes years. A
                new <b>system</b>, meaning the packaging, memory, networking and security around existing silicon,
                takes months.
              </p>
              <p>
                Google also says more of its direction now comes from outside. TPUs have nearly 100 customers, from
                frontier labs to trading firms, and those customers can now install TPUs in their own data centres.
              </p>
              <p className="post-pull">
                Google is now specialising inside a single generation. The accelerator that wins is the one shaped most
                closely to its job.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="generations" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="02" kicker="The record">
              Eight generations, one direction
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                The first TPU went into Google&apos;s data centres in 2015. It was built on a 28 nm process, ran
                inference only, and delivered 92 trillion 8-bit operations a second at about 40 W. Google&apos;s
                architects put it at 30 times the performance per watt of the GPUs of its day, and 80 times that of the
                CPUs.
              </p>
              <p>Every generation since has moved closer to the work.</p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <p className="post-fig__title">Performance per watt, relative to TPU v2</p>
                <p className="post-fig__sub">Whole pods, at design power</p>
                <Bars rows={PER_WATT} max={29.3} tip="4rem" />
              </div>
              <figcaption>
                Source: Jouppi et al., IEEE Micro, 2026. Google says TPU 8t and TPU 8i deliver up to twice
                Ironwood&apos;s performance per watt.
              </figcaption>
            </figure>
          </div>

          <figure className="post-fig">
            <div className="post-table-wrap" tabIndex={0} role="region" aria-label="Every TPU generation">
              <table className="post-table">
                <caption>
                  Every TPU generation <small>2015 to 2026</small>
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Generation</th>
                    <th scope="col">Year</th>
                    <th scope="col">Built for</th>
                    <th scope="col">Memory</th>
                    <th scope="col">Peak compute</th>
                    <th scope="col">Largest pod</th>
                  </tr>
                </thead>
                <tbody>
                  {GENERATIONS.map((row) => (
                    <tr key={row.name} className={row.fresh ? "is-new" : undefined}>
                      <th scope="row">{row.name}</th>
                      <td className="num">{row.year}</td>
                      <td>{row.job}</td>
                      <td className="num">{row.memory}</td>
                      <td className="num">{row.peak}</td>
                      <td className="num">{row.pod}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption>
              Memory and peak compute are for one accelerator. Peak compute is quoted at the precision of its day: 8-bit
              integer for TPU v1, 16-bit up to Trillium, 8-bit for Ironwood and 4-bit for the eighth generation.
              Sources: Jouppi et al. for TPU v2 to Ironwood, and Google for the rest.
            </figcaption>
          </figure>

          <div className="cols post-sec__grid">
            <div className="post-sec__body post-prose">
              <p>Five turning points stand out.</p>
              <ul className="post-points">
                {POINTS.map((point) => (
                  <li key={point.year}>
                    <span>{point.year}</span>
                    <span>
                      <b>{point.name}.</b> {point.change}
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                Google&apos;s architects added up the gains this year in IEEE Micro. From TPU v2 to Ironwood, peak
                performance per accelerator rose about 100 times, supercomputer performance about 3,600 times, and
                performance per watt about 30 times. The architecture stayed stable throughout, while Transformers grew
                to 74% of the workload.
              </p>
              <p className="post-pull">
                That last number matters most. When the workload settles, silicon built for it stops being a risk and
                starts to compound.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="field" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="03" kicker="The field">
              How the eighth generation compares
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Every major player now ships, or is building, silicon closer to its own workload. Here is the current
                generation from each, on the figures they publish.
              </p>
            </div>
          </div>

          <figure className="post-fig">
            <div className="post-table-wrap" tabIndex={0} role="region" aria-label="Current accelerators compared">
              <table className="post-table">
                <caption>
                  Current accelerators <small>One accelerator each</small>
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Accelerator</th>
                    <th scope="col">Built for</th>
                    <th scope="col">Memory</th>
                    <th scope="col">Peak compute</th>
                    <th scope="col">Announced</th>
                  </tr>
                </thead>
                <tbody>
                  {FIELD.map((row) => (
                    <tr key={row.name} className={row.fresh ? "is-new" : undefined}>
                      <th scope="row">{row.name}</th>
                      <td>{row.job}</td>
                      <td className="num">{row.memory}</td>
                      <td className="num">{row.peak}</td>
                      <td className="num">{row.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption>
              Memory is high-bandwidth memory. Peak compute is each maker&apos;s own figure, quoted at different
              precisions, so read it as scale and not as a ranking. AMD&apos;s is its 2.9 exaFLOPS rack divided by 72
              accelerators.
            </figcaption>
          </figure>

          <ul className="cols ways">
            {MAKERS.map((maker) => (
              <li key={maker.name}>
                <h3>{maker.name}</h3>
                <p>{maker.body}</p>
              </li>
            ))}
          </ul>

          <div className="post-fig">
            <Photos photos={FIELD_PHOTOS} />
          </div>
        </div>
      </section>

      <section id="benchmarks" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="04" kicker="The evidence">
              What the independent benchmarks say
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Peak compute is a brochure number. Cost per token at a given speed is what you pay. SemiAnalysis
                measures exactly that on InferenceX, its open benchmark.
              </p>
              <p>
                Serving Qwen3.5 397B at 8-bit precision, at 100 tokens a second for each user, Ironwood delivered a
                million tokens for <b>$0.181</b>. Nvidia&apos;s B200 came in at $0.222 and its B300 at $0.276. That is
                19% and 34% cheaper, from the TPU generation before this one.
              </p>
              <p>
                On AgentX, which models long agent sessions, Ironwood produced <b>1.85 times the tokens per dollar</b>{" "}
                of Nvidia&apos;s GB300 rack at the same precision, and 1.7 times the tokens per megawatt. Power explains
                much of it: SemiAnalysis plans for about 1.2 kW for each Ironwood accelerator and 2.1 kW for each GB300
                GPU.
              </p>
            </div>
          </div>

          <figure className="post-fig">
            <div className="post-fig__frame">
              <Legend items={[{ label: "Google TPU v7, Ironwood", hi: true }, { label: "Nvidia" }]} />
              <div className="post-charts">
                <div>
                  <div className="post-chart__head">
                    <p className="post-fig__title">Cost of a million tokens</p>
                    <p className="post-fig__sub">
                      InferenceX, Qwen3.5 397B at 8-bit, 100 tokens a second per user. Lower is better.
                    </p>
                  </div>
                  <Bars rows={COST} max={0.276} tip="4.5rem" />
                </div>
                <div>
                  <div className="post-chart__head">
                    <p className="post-fig__title">Million tokens per dollar</p>
                    <p className="post-fig__sub">
                      AgentX, Qwen3.5 397B, 200 tokens a second per user. Higher is better.
                    </p>
                  </div>
                  <Bars rows={PER_DOLLAR} max={188.1} tip="4.5rem" />
                </div>
              </div>
            </div>
            <figcaption>
              Source: SemiAnalysis InferenceX, 7 September 2026, and AgentX, 19 October 2026. Costs are
              SemiAnalysis&apos;s modelled cost of ownership for an outside buyer, not invoices.
            </figcaption>
          </figure>

          <div className="cols post-sec__grid">
            <div className="post-sec__body post-prose">
              <p>
                Nvidia still wins one comparison, and it is the instructive one. Run the GB300 at 4-bit precision, a
                number format Ironwood does not have, and it produces 1.84 times the tokens per dollar. TPU 8i adds
                native 4-bit support, and SemiAnalysis expects it to compete with Nvidia&apos;s Rubin racks.
              </p>
              <p className="post-pull">
                Every gap on this chart is a specialisation gap: a number format, a network or a memory budget shaped to
                the job.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="forces" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="05" kicker="The forces">
              Why everyone is specialising
            </Head>
            <div className="post-sec__body post-prose">
              <p>Three forces drive this, and they feed each other.</p>
              <h3>Power is the limit</h3>
              <p>
                The International Energy Agency puts data-centre electricity use at about 415 TWh in 2024 and expects it
                to more than double, to about 945 TWh, by 2030. Google says it outright: power, not just the supply of
                silicon, is now a binding constraint. When capacity is bought by the gigawatt, performance per watt is
                revenue.
              </p>
              <h3>Margin is the prize</h3>
              <p>
                Nvidia&apos;s data-centre business took in $89.0 billion in a single quarter this year, and the company
                guides to a gross margin of about 74%. A lab that runs its own silicon keeps part of that margin and
                sets its own roadmap.
              </p>
              <dl className="readout">
                {FORCES.map((row) => (
                  <div key={row.term}>
                    <dt>{row.term}</dt>
                    <dd className="readout__value">{row.value}</dd>
                    <dd className="readout__line">{row.line}</dd>
                  </div>
                ))}
              </dl>
              <h3>Physics sets the terms</h3>
              <p>
                Under both sits one fact about silicon: moving a number costs far more than computing with it. In Mark
                Horowitz&apos;s widely cited figures, an 8-bit add takes 0.03 picojoules. Reading 32 bits from DRAM
                takes 640. That is a gap of more than 20,000 times.
              </p>
            </div>
            <figure className="post-fig post-fig--text">
              <div className="post-fig__frame">
                <Legend items={[{ label: "Arithmetic" }, { label: "Memory access", hi: true }]} />
                <p className="post-fig__title">Energy for one operation</p>
                <p className="post-fig__sub">Picojoules, on a log scale. Each line is ten times the one before.</p>
                <LogDots rows={ENERGY} min={0.01} max={1000} ticks={ENERGY_TICKS} />
              </div>
              <figcaption>Source: Mark Horowitz, ISSCC 2014. Figures are for a 45 nm process.</figcaption>
            </figure>
            <div className="post-sec__body post-prose">
              <p>
                Each step of specialisation shortens the trip. TPU 8i triples its on-die memory to 384 MB. Number
                formats shrink from 16 bits to 8 to 4. And the Boardfly network cuts the longest path between two
                accelerators from 16 hops to 7.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="spectrum" className="post-spectrum band-night">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <div className="container relative">
          <p className="post-eyebrow">
            <b>06</b> · The pattern
          </p>
          <div className="cols head-split" style={{ marginTop: "var(--space-sm)" }}>
            <h2>The specialisation spectrum</h2>
            <p className="lead">Put the whole industry on one axis and the direction is hard to miss.</p>
          </div>

          <Spectrum />

          <div className="post-fig">
            <Photos photos={END_PHOTOS} night />
          </div>

          <div className="cols post-sec__grid" style={{ marginTop: "var(--space-2xl)" }}>
            <div className="post-sec__body post-prose">
              <p>
                Each step trades flexibility for efficiency, and each step pays off once the workload holds still.
                Bitcoin mining ran the whole course.
              </p>
              <ul className="post-ladder" aria-label="Bitcoin mining hardware, in order">
                <li>
                  <span className="post-chip">CPU</span>
                  <Arrow />
                </li>
                <li>
                  <span className="post-chip">GPU</span>
                  <Arrow />
                </li>
                <li>
                  <span className="post-chip">FPGA</span>
                  <Arrow />
                </li>
                <li>
                  <span className="post-chip post-chip--new">ASIC</span>
                </li>
              </ul>
              <p>
                The energy to compute a billion hashes fell from thousands of joules on CPUs to less than 0.02 on
                today&apos;s ASICs. Once the algorithm was fixed, fixed-function silicon won completely.
              </p>
              <p>
                AI models are not SHA-256. They change. But the ground under them has settled: Transformers are 74% of
                Google&apos;s training workload, and the TPU architecture has held steady for five training
                generations. Design cycles are shortening too. Google now uses AlphaChip and Gemini to produce layouts
                in hours, not weeks.
              </p>
              <p className="post-pull">
                When a model stays in production for a year or more, the model is the workload. The most efficient
                silicon is the silicon built around it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="labs" className="post-sec post-sec--after-night">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="07" kicker="For labs">
              What this means for a lab with its own model
            </Head>
            <div className="post-sec__body post-prose">
              <p>If you run your own model at scale, four things follow.</p>
            </div>
          </div>
          <ul className="cols ways">
            {TAKEAWAYS.map((item) => (
              <li key={item.head}>
                <h3>{item.head}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="next" className="post-sec">
        <div className="container">
          <div className="cols post-sec__grid">
            <Head step="08" kicker="Next">
              Where this goes next
            </Head>
            <div className="post-sec__body post-prose">
              <p>
                Google has shown that specialisation pays at every level it has tried: the die, the package, the network
                and the rack. It has also shown that the time to build a specialised system is falling from years to
                months. The next level is the model itself.
              </p>
              <p>
                That is what Aercrist does. We design a core around your model, with your team, and take it to silicon:
                one core, or a production line of them. Each core is shaped to one model&apos;s layers and precision, with
                its weights held in SRAM beside the logic, so the energy spent moving data falls away.
              </p>
              <p className="post-pull">If your model is your product, it should have silicon of its own.</p>
              <div className="post-actions">
                <a href="mailto:partners@aercrist.com?subject=Briefing" className="btn btn--accent">
                  Request a briefing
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
                  <li key={source.label + (source.links[0]?.href ?? "")}>
                    {source.label}
                    {source.links.map((link, index) => (
                      <span key={link.href}>
                        {index > 0 ? " and " : null}
                        <a href={link.href} className="link" target="_blank" rel="noopener noreferrer">
                          {link.text}
                        </a>
                      </span>
                    ))}
                    {source.tail}
                  </li>
                ))}
              </ol>
              <p className="post-note">
                Vendor figures are each maker&apos;s own and are not like-for-like. Benchmark costs are modelled, and
                the benchmark&apos;s live charts may hold newer runs than the ones quoted here.
              </p>
            </div>
          </div>
        </div>
      </section>
    </article>
    </PageFrame>
  );
}
