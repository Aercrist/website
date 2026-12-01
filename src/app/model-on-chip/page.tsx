import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { InferenceField } from "@/components/home/InferenceField";
import { StoryBody, StoryIntro } from "@/components/home/Story";
import { POSTS } from "./studies/posts";

/* Model on Chip: the former homepage. The landing story (src/components/home/Story.tsx), then the open studies
   from ./studies/posts.ts. Every other page, file and repository is reached from the header and the footer
   (src/lib/site-map.ts). */

const PAGE_URL = "https://aercrist.com/model-on-chip";
const PAGE_DESCRIPTION =
  "Custom cores designed around the models you ship. We take custom silicon from architecture to tape-out, co-designed around your own model.";

export const metadata: Metadata = {
  title: "Model on Chip",
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: "Model on Chip | Aercrist",
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
  },
  twitter: { card: "summary", title: "Model on Chip | Aercrist", description: PAGE_DESCRIPTION },
};

export default function Page() {
  return (
    <PageFrame tone="paper">
      <div className="home">
        <StoryIntro />

        <nav className="moc-jump" aria-label="On this page">
          On this page: <a href="#past-the-gpu">Designing past the GPU</a> ·{" "}
          <a href="#architectures">Three architectures</a> · <a href="#work-with-us">How to work with us</a> ·{" "}
          <a href="#open-studies">Open studies</a>
        </nav>

        <InferenceField />

        <StoryBody />

        <section id="open-studies" className="moc-studies" aria-labelledby="open-studies-head">
          <h2 id="open-studies-head">Open studies</h2>
          <ul className="moc-cards">
            {POSTS.map((post) => (
              <li key={post.href}>
                <Link href={post.href} className="moc-card">
                  <time dateTime={post.date} className="moc-card__date">
                    {post.date}
                  </time>
                  <span className="moc-card__title">{post.title}</span>
                  <span className="moc-card__desc">{post.description}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="moc-studies__all">
            <Link href="/model-on-chip/studies" className="link">
              All studies and their repositories
            </Link>
          </p>
        </section>
      </div>
    </PageFrame>
  );
}
