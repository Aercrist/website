import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { PageFrame } from "@/components/PageFrame";
import { cn } from "@/lib/silicon/cn";

// The kit's brand fonts, loaded only here so the specimens show the real faces.
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], display: "swap", preload: false });

const MAILTO = "mailto:partners@aercrist.com?subject=Press%20inquiry";
const LOGOS_DIR = "/press/logos";

export const metadata: Metadata = {
  title: "Press",
  description:
    "The Aercrist media kit: logos, brand colours, typography, approved company descriptions and the contact for media inquiries.",
  alternates: { canonical: "https://aercrist.com/press" },
};

/* The company lines first, then one line per commercial track. Approved copy, published verbatim. */
const COMPANY = [
  { label: "One line", text: "Clean-sheet silicon and edge systems, shaped around one workload." },
  {
    label: "Short",
    text: "Aercrist designs custom ASICs, FPGA pipelines and milliwatt sensor-processors from scratch, for always-on sensing and autonomy, model inference, and microsecond-deterministic execution.",
  },
  {
    label: "One paragraph",
    text: "Aercrist designs clean-sheet silicon and edge systems around one workload at a time. General-purpose chips spend most of their power and time moving data they never needed; Aercrist builds custom ASICs, FPGA pipelines and milliwatt sensor-processors that compute on change and keep state beside the logic, taking hard real-time sensing, model inference and microsecond execution from physics to TSMC tape-out. Its team of neuromorphic, mixed-signal and custom-silicon architects has taken event-driven and state-space AI processors through 130 nm and 65 nm foundry tape-outs and into field deployment. Aercrist works with commercial build partners across the United States, Europe, Singapore and Australia. Learn more at aercrist.com.",
  },
  { label: "Tagline", text: "Compute on change. Keep state beside the logic." },
];

const TRACKS = [
  {
    label: "Always-On Sensing & Autonomy",
    text: "Multi-modal sensor-processors that run at 10 to 150 mW for months on solar or a small battery, classify and locate events on the chip, and send compact event metadata instead of continuous video.",
  },
  {
    label: "Model on Chip",
    text: "Custom inference cores and SoCs co-designed around a customer's own state-space, hybrid, low-bit or mixture-of-experts model, with weights in on-chip SRAM to cut joules per token and tail latency.",
  },
  {
    label: "Deterministic Compute",
    text: "Cycle-accurate custom RTL, FPGA acceleration and TSMC ASIC datapaths for high-frequency trading and ultra-low-latency pipelines, with a fixed cycle count from tick to decision.",
  },
];

type Tone = "graphite" | "white";
type Logo = {
  name: string;
  title: string;
  note: string;
  width: number;
  height: number;
  variants: { colour: string; tone: Tone }[];
};

/* Mint and white marks sit on Graphite, the black mark on white. The mint mark never goes on white. */
const LOGOS: Logo[] = [
  {
    name: "lockup",
    title: "Lockup",
    note: "The icon and wordmark together. Use it by default.",
    width: 2453.5,
    height: 820.5,
    variants: [
      { colour: "mint", tone: "graphite" },
      { colour: "white", tone: "graphite" },
      { colour: "black", tone: "white" },
    ],
  },
  {
    name: "wordmark",
    title: "Wordmark",
    note: "Where the icon is redundant or the space is wide.",
    width: 1403.5,
    height: 279,
    variants: [
      { colour: "mint", tone: "graphite" },
      { colour: "white", tone: "graphite" },
      { colour: "black", tone: "white" },
    ],
  },
  {
    name: "icon",
    title: "Icon",
    note: "For favicons and square crops. Not a substitute for the lockup on first use.",
    width: 860,
    height: 820.5,
    variants: [
      { colour: "mint", tone: "graphite" },
      { colour: "white", tone: "graphite" },
      { colour: "black", tone: "white" },
    ],
  },
  {
    name: "avatar",
    title: "Avatar",
    note: "Square profile images on Graphite or Black. SVG and 1024px PNG.",
    width: 1387.1,
    height: 1387.1,
    variants: [
      { colour: "graphite", tone: "graphite" },
      { colour: "black", tone: "graphite" },
    ],
  },
];

const RULES = [
  "Use the mint or white mark on Graphite or other dark surfaces, and the black mark on white or light ones.",
  "Never place the mint mark on white.",
  "Keep the core green in the mint colourway.",
  "Don't recolour, stretch, rotate or outline the marks, and don't add glows or other effects.",
  "Never rebuild the wordmark from a font.",
  "Leave clear space of at least half the icon's width on every side.",
  "Never mix colourways within a lockup.",
];

const COLOURS = [
  { name: "Graphite", hex: "#1E2525", use: "Preferred dark surface", token: "graphite" },
  { name: "Mint", hex: "#CAECE4", use: "Mark and highlight", token: "mint" },
  { name: "Core Green", hex: "#5DF2B2", use: "Core and accents, used sparingly", token: "core" },
  { name: "Black", hex: "#000000", use: "Mark on light surfaces", token: "black" },
  { name: "White", hex: "#FFFFFF", use: "Mark on dark surfaces", token: "white" },
];

const NAMES = [
  { term: "Legal name", detail: "Aercrist, Inc." },
  { term: "In copy", detail: "Always “Aercrist”" },
  {
    term: "What it designs",
    detail: "Custom silicon and deterministic edge systems: always-on sensing and autonomy, model-on-chip inference cores, and ultra-low-latency compute.",
  },
  { term: "Website", detail: "aercrist.com" },
];

function label(colour: string) {
  return colour.charAt(0).toUpperCase() + colour.slice(1);
}

export default function PressPage() {
  return (
    <PageFrame tone="night">
      <section className="hero band-night hero--mast">
        <div className="container">
          <div className="cols hero__grid">
          <h1>Press and media kit.</h1>
          <div className="hero__side">
            <p className="lead">Logos, colours and approved descriptions of Aercrist, for editorial use.</p>
            <div className="hero__actions">
              <a href="/press/aercrist-media-kit.zip" download className="btn btn--accent">
                Download the media kit
              </a>
              <a href="/press/aercrist-brand-quick-reference.pdf" className="btn">
                Brand quick reference (PDF)
              </a>
            </div>
            <p className="press__size">ZIP, 1.4 MB. PDF, 116 KB.</p>
          </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Company description</h2>
          <div className="doc__body">
            <p>Use these as written.</p>
            {COMPANY.map((item) => (
              <div key={item.label} className="press__copy">
                <div className="press__copy-head">
                  <h3>{item.label}</h3>
                  <CopyButton text={item.text} label={`the ${item.label.toLowerCase()} description`} />
                </div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Commercial tracks</h2>
          <div className="doc__body">
            <p>One line for each track. Use these as written.</p>
            {TRACKS.map((item) => (
              <div key={item.label} className="press__copy">
                <div className="press__copy-head">
                  <h3>{item.label}</h3>
                  <CopyButton text={item.text} label={`the ${item.label.toLowerCase()} description`} />
                </div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Logos</h2>
          <div className="doc__body">
            {LOGOS.map((logo) => (
              <div key={logo.name} className="doc__item">
                <h3>{logo.title}</h3>
                <p>{logo.note}</p>
                <ul className="press__tiles">
                  {logo.variants.map((variant) => {
                    const file = `${LOGOS_DIR}/aercrist-${logo.name}-${variant.colour}`;
                    return (
                      <li key={variant.colour}>
                        <div
                          className={cn(
                            "press__tile",
                            `press__tile--${variant.tone}`,
                            `press__tile--${logo.name}`,
                          )}
                        >
                          <Image
                            src={`${file}.svg`}
                            alt={`Aercrist ${logo.title.toLowerCase()}, ${variant.colour}`}
                            width={logo.width}
                            height={logo.height}
                            unoptimized
                          />
                        </div>
                        <p className="press__tile-meta">
                          <span>{label(variant.colour)}</span>
                          <a href={`${file}.svg`} download className="link">
                            SVG
                          </a>
                          <a href={`${file}.png`} download className="link">
                            PNG
                          </a>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="doc__item">
              <h3>Using the logo</h3>
              <ul className="doc__list">
                {RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Colours</h2>
          <div className="doc__body">
            <ul className="press__swatches">
              {COLOURS.map((colour) => (
                <li key={colour.name}>
                  <span aria-hidden className={cn("press__swatch", `press__swatch--${colour.token}`)} />
                  <b>{colour.name}</b>
                  <code>{colour.hex}</code>
                  <span className="press__use">{colour.use}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Typography</h2>
          <div className="doc__body">
            <div className="doc__item">
              <p className="press__eyebrow">Headlines and body, 400 to 700</p>
              <p className={cn("press__specimen", inter.className)}>Inter</p>
            </div>
            <div className="doc__item">
              <p className="press__eyebrow">Eyebrows, labels and UI, uppercase and tracked</p>
              <p className={cn("press__specimen press__specimen--mono", jetbrains.className)}>JetBrains Mono</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Name usage</h2>
          <div className="doc__body">
            <dl className="doc__facts">
              {NAMES.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Media inquiries</h2>
          <div className="doc__body">
            <h3>Ben Blaine, CEO</h3>
            <p>
              <a href={MAILTO} className="link">
                partners@aercrist.com
              </a>
            </p>
            <p className="press__legal">
              © Aercrist, Inc. The Aercrist name and logo are trademarks of Aercrist, Inc. Assets are provided for
              editorial use in coverage of the company.
            </p>
            <p>
              <Link href="/" className="link">
                Back to aercrist.com
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
