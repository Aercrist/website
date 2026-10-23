import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/silicon/cn";

// The kit's brand fonts, loaded only here so the specimens show the real faces.
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], display: "swap", preload: false });

const MAILTO = "mailto:ben@aercrist.com?subject=Press%20inquiry";
const LOGOS_DIR = "/press/logos";

export const metadata: Metadata = {
  title: "Press",
  description:
    "The Aercrist media kit: logos, brand colours, typography, approved company descriptions and the contact for media inquiries.",
  alternates: { canonical: "https://aercrist.com/press" },
};

/* Approved copy from the media kit, published verbatim. */
const DESCRIPTIONS = [
  { label: "One line", text: "Custom AI cores for companies that run their own models" },
  {
    label: "Short",
    text: "Aercrist designs custom neuromorphic AI cores for AI labs and companies that run their own models. Each core is built around the customer's model and designed to use 10–1000x less power.",
  },
  {
    label: "One paragraph",
    text: "Aercrist designs custom neuromorphic AI cores for AI labs and companies that run their own models. Each core is co-designed around the customer's model and loads its weights, so a retrain runs on the cores the customer already has; when the model itself moves on, Aercrist upgrades the base core and tapes out the next batch. Aercrist cores are designed to use 10–1000x less power, depending on the model, with the largest gains where power, latency or cost per inference is constrained. Customers' models and data stay on their own hardware. The team brings decades of neuromorphic systems engineering. Learn more at aercrist.com.",
  },
  { label: "Tagline", text: "Cores built like a brain. Shipped like software." },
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
  { term: "What it designs", detail: "Cores" },
  { term: "Website", detail: "aercrist.com" },
];

function label(colour: string) {
  return colour.charAt(0).toUpperCase() + colour.slice(1);
}

export default function PressPage() {
  return (
    <>
      <section className="hero band-night">
        <div className="container cols hero__grid">
          <h1>Press and media kit.</h1>
          <div className="hero__side">
            <p className="lead">Logos, colours and approved descriptions of Aercrist, for editorial use.</p>
            <div className="hero__actions">
              <a href="/press/aercrist-media-kit.zip" download className="btn btn--accent si-border-beam si-cta-glow">
                Download the media kit
              </a>
              <a href="/press/aercrist-brand-quick-reference.pdf" className="btn">
                Brand quick reference (PDF)
              </a>
            </div>
            <p className="press__size">ZIP, 1.2 MB. PDF, 116 KB.</p>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <div className="container cols">
          <h2>Company descriptions</h2>
          <div className="doc__body">
            <p>Use these as written.</p>
            {DESCRIPTIONS.map((item) => (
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
                  <span aria-hidden className={cn("press__chip", `press__chip--${colour.token}`)} />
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
                ben@aercrist.com
              </a>
            </p>
            <p className="press__legal">
              © Aercrist, Inc. The Aercrist name and logo are trademarks of Aercrist, Inc. Assets are provided for
              editorial use in coverage of the company.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
