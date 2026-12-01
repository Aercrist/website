import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { REPOS } from "@/lib/site-map";
import { POSTS } from "./posts";

/* The studies index: every study, newest first, then the open repositories behind them (src/lib/site-map.ts). */

const URL = "https://aercrist.com/model-on-chip/studies";
const DESCRIPTION = "Open hardware studies and notes on silicon for AI inference, from Aercrist.";

export const metadata: Metadata = {
  title: "Studies",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { type: "website", siteName: "Aercrist", title: "Studies | Aercrist", description: DESCRIPTION, url: URL },
};

function Arrow({ external }: { external?: boolean }) {
  return (
    <svg className="home-row__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
      {external ? <path d="M5 11l6-6M6 5h5v5" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
    </svg>
  );
}

export default function StudiesIndex() {
  return (
    <PageFrame tone="paper">
      <div className="home">
        <h1 className="studies__title">Studies</h1>
        <p className="studies__lead">Open hardware studies and notes on silicon for AI inference.</p>

        <section className="home-sec" aria-labelledby="sec-posts">
          <h2 id="sec-posts" className="home-sec__head">
            <span className="home-sec__label">{POSTS.length} studies</span>
          </h2>
          <ul className="home-list">
            {POSTS.map((post) => (
              <li key={post.href}>
                <Link href={post.href} className="home-row">
                  <span className="home-row__text">
                    <span className="home-row__title">{post.title}</span>
                    <span className="home-row__desc">{post.description}</span>
                  </span>
                  <kbd className="home-row__tag">
                    <time dateTime={post.date}>{post.date}</time>
                  </kbd>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-sec" aria-labelledby="sec-repos">
          <h2 id="sec-repos" className="home-sec__head">
            <span className="home-sec__label">Open repositories</span>
          </h2>
          <ul className="home-list">
            {REPOS.map((repo) => (
              <li key={repo.href}>
                <a href={repo.href} className="home-row" target="_blank" rel="noopener noreferrer">
                  <span className="home-row__text">
                    <span className="home-row__title">{repo.label}</span>
                    <span className="home-row__desc">{repo.note}</span>
                  </span>
                  <kbd className="home-row__tag">github</kbd>
                  <Arrow external />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageFrame>
  );
}
