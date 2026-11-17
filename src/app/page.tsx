/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { InferenceField } from "@/components/home/InferenceField";

/* The home page is an index: every page, post, file and contact on the site, one row each.
   Add a post or a page by adding a row below. The study repos (github.com/Aercrist/inkling2-core-study,
   github.com/Aercrist/dsv41-accel-study) go under "/research" once they are public. */

const CONTACT = "partners@aercrist.com";
const UPDATED = "2026-11-17";

type Row = {
  title: string;
  description: string;
  href: string;
  tag: string;
  /* internal pages use next/link; static files and other sites use a plain link */
  kind: "page" | "static" | "external";
};

type Section = { path: string; label: string; rows: Row[] };

const SECTIONS: Section[] = [
  {
    path: "/blog",
    label: "Writing",
    rows: [
      {
        title: "We designed a decode chip for DeepSeek-V4.1-Flash",
        description: "An open hardware study: half of every decode step is waiting, and what a chip does about it.",
        href: "/blog/deepseek-v41-flash-decode-silicon",
        tag: "2026-11-17",
        kind: "page",
      },
      {
        title: "We designed a core for Inkling 2 Small",
        description: "An open hardware study: reloadable weights on the die against B300 GPUs.",
        href: "/blog/inkling-2-small-on-purpose-built-silicon",
        tag: "2026-11-15",
        kind: "page",
      },
      {
        title: "Four TPUs in one year",
        description: "Google just showed where AI silicon is going.",
        href: "/blog/four-tpus-one-year-specialised-silicon",
        tag: "2026-11-09",
        kind: "page",
      },
    ],
  },
  {
    path: "/pages",
    label: "Pages",
    rows: [
      { title: "About", description: "The company, what we do and who runs it.", href: "/about", tag: "page", kind: "page" },
      { title: "Press kit", description: "Logos, colours, typography and approved descriptions.", href: "/press", tag: "page", kind: "page" },
      {
        title: "AI inference market map",
        description: "Who builds inference silicon, and how they compare.",
        href: "/market",
        tag: "page",
        kind: "static",
      },
    ],
  },
  {
    path: "/research",
    label: "Research",
    rows: [
      {
        title: "DeepSeek-V4.1 accelerator study",
        description: "Simulator, calibration and router RTL, open on GitHub.",
        href: "https://github.com/Aercrist/dsv41-accel-study",
        tag: "github",
        kind: "external",
      },
    ],
  },
  {
    path: "/files",
    label: "Files",
    rows: [
      {
        title: "Brand quick reference",
        description: "The brand on one page.",
        href: "/press/aercrist-brand-quick-reference.pdf",
        tag: "pdf",
        kind: "static",
      },
      { title: "Media kit", description: "Every logo in every colourway.", href: "/press/aercrist-media-kit.zip", tag: "zip", kind: "static" },
      { title: "Sitemap", description: "Every public URL, for machines.", href: "/sitemap.xml", tag: "xml", kind: "static" },
    ],
  },
];

const SOCIAL: Row = {
  title: "Ben Blaine on X",
  description: "@benblainex, founder and CEO.",
  href: "https://x.com/benblainex",
  tag: "x.com",
  kind: "external",
};

function Arrow({ external }: { external: boolean }) {
  return (
    <svg className="home-row__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
      {external ? <path d="M5 11l6-6M6 5h5v5" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
    </svg>
  );
}

function RowBody({ row }: { row: Row }) {
  return (
    <>
      <span className="home-row__text">
        <span className="home-row__title">{row.title}</span>
        <span className="home-row__desc">{row.description}</span>
      </span>
      <kbd className="home-row__tag">{row.tag}</kbd>
      <Arrow external={row.kind === "external"} />
    </>
  );
}

function RowLink({ row }: { row: Row }) {
  if (row.kind === "page") {
    return (
      <Link href={row.href} className="home-row">
        <RowBody row={row} />
      </Link>
    );
  }
  const external = row.kind === "external";
  return (
    <a
      href={row.href}
      className="home-row"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <RowBody row={row} />
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

export default function Page() {
  return (
    <div className="home">
      <header className="home-head">
        <h1 className="home-head__logo">
          <img src="/press/logos/aercrist-lockup-black.svg" alt="Aercrist" width={2454} height={820} />
        </h1>
        <p className="home-head__line">Custom ASICs for companies that build their own AI models.</p>
        <p className="home-head__meta">Aercrist, Inc. · Delaware · Cape Town</p>
      </header>

      <InferenceField />

      {SECTIONS.map((section) => (
        <section key={section.path} className="home-sec" aria-labelledby={`sec-${section.label}`}>
          <h2 id={`sec-${section.label}`} className="home-sec__head">
            <span className="home-sec__path">{section.path}</span>
            <span className="home-sec__label">{section.label}</span>
          </h2>
          <ul className="home-list">
            {section.rows.map((row) => (
              <li key={row.href}>
                <RowLink row={row} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="home-sec" aria-labelledby="sec-contact">
        <h2 id="sec-contact" className="home-sec__head">
          <span className="home-sec__path">/contact</span>
          <span className="home-sec__label">Contact</span>
        </h2>
        <ul className="home-list">
          <li className="home-mail">
            <a href={`mailto:${CONTACT}?subject=Aercrist`} className="home-row">
              <span className="home-row__text">
                <span className="home-row__title">{CONTACT}</span>
                <span className="home-row__desc">Tell us what you run. Ben reads and replies to every message himself.</span>
              </span>
              <kbd className="home-row__tag">mail</kbd>
              <Arrow external={false} />
            </a>
            <CopyButton text={CONTACT} label="email address" />
          </li>
          <li>
            <RowLink row={SOCIAL} />
          </li>
        </ul>
      </section>

      <footer className="home-foot">
        <span>© 2026 Aercrist, Inc.</span>
        <span>
          last updated <time dateTime={UPDATED}>{UPDATED}</time>
        </span>
      </footer>
    </div>
  );
}
