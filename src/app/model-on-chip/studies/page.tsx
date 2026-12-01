/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { POSTS } from "./posts";

/* The blog index: every post, newest first, in the same rows as the home page. */

const URL = "https://aercrist.com/model-on-chip/studies";
const DESCRIPTION = "Open hardware studies and notes on silicon for AI inference, from Aercrist.";

export const metadata: Metadata = {
  title: "Studies",
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { type: "website", siteName: "Aercrist", title: "Studies | Aercrist", description: DESCRIPTION, url: URL },
};

export default function BlogIndex() {
  return (
    <div className="home">
      <header className="home-head">
        <p className="home-head__logo">
          <Link href="/" aria-label="Aercrist home">
            <img src="/press/logos/aercrist-lockup-black.svg" alt="Aercrist" width={2454} height={820} />
          </Link>
        </p>
        <SiteNav current="Model on Chip" />
        <h1 className="home-head__line">Studies</h1>
        <p className="home-head__meta">Open hardware studies and notes on silicon for AI inference.</p>
      </header>

      <section className="home-sec" aria-labelledby="sec-posts">
        <h2 id="sec-posts" className="home-sec__head">
          <span className="home-sec__path">/model-on-chip/studies</span>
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
                <svg className="home-row__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="home-foot">
        <span>© 2026 Aercrist, Inc.</span>
        <Link href="/">aercrist.com</Link>
      </footer>
    </div>
  );
}
