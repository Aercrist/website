import type { Metadata } from "next";
import Image from "next/image";

const MAILTO = "mailto:info@aercrist.com?subject=Aercrist";

export const metadata: Metadata = {
  title: "About Ben Blaine",
  description:
    "Ben Blaine founded Aercrist. He has spent his career getting products into use, from SnapScan and OfferZen to Neurabuild.",
  alternates: { canonical: "https://aercrist.com/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 pb-24 pt-28 sm:px-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-si-accent">About</p>
      <h1 className="mt-4 text-4xl font-light tracking-[-0.03em] text-si-fg md:text-5xl">
        Ben Blaine
      </h1>
      <p className="mt-3 text-lg text-si-muted">Founder of Aercrist</p>

      <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start">
        <Image
          src="/images/ben-blaine-headshot.png"
          alt="Ben Blaine"
          width={320}
          height={320}
          className="aspect-square w-36 shrink-0 object-cover sm:w-44"
          priority
        />
        <div className="space-y-5 text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
          <p>
            Ben is the person you write to. He starts every Aercrist project, and he stays on it
            until the chip is designed.
          </p>
          <p>
            He grew up around the Helderberg, studied at Stellenbosch, and lives in Camps Bay. The
            work he talks about is products people still use.
          </p>
        </div>
      </div>

      <div className="mt-12 space-y-5 text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
        <p>
          He was at SnapScan early, when a phone payment still had to be explained to the person
          holding the phone. He then spent several years at OfferZen, building a community of
          developers and, with Investec, the Programmable Banking beta that let a developer run
          their own code when a card was used.
        </p>
        <p>
          In 2022 he founded Neurabuild to take research out of a lab and put a working product in
          front of the people it was built for. ReadUp went into classrooms. EcoEar went into the
          field. He also works with MoneyBadger.
        </p>
        <p>
          Aercrist is that same job, applied to a chip. A customer already has a machine. It has to
          make one decision, next to the sensors, on a small battery, with no network. Ben's
          part is to understand that job and to bring in the people who can design the silicon for
          it. You own the design.
        </p>
      </div>

      <ul className="mt-12 divide-y divide-si-line border border-si-line text-sm">
        <li>
          <a href={MAILTO} className="flex min-h-11 items-center justify-between px-4 py-3 hover:bg-white">
            <span className="text-si-fg">Email</span>
            <span className="text-si-accent">info@aercrist.com</span>
          </a>
        </li>
        <li>
          <a
            href="https://x.com/benblainex"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-between px-4 py-3 hover:bg-white"
          >
            <span className="text-si-fg">X</span>
            <span className="text-si-accent">@benblainex</span>
          </a>
        </li>
        <li>
          <a
            href="https://github.com/benblaine"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-between px-4 py-3 hover:bg-white"
          >
            <span className="text-si-fg">GitHub</span>
            <span className="text-si-accent">benblaine</span>
          </a>
        </li>
        <li>
          <a
            href="https://benblaine.org"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-between px-4 py-3 hover:bg-white"
          >
            <span className="text-si-fg">Personal site</span>
            <span className="text-si-accent">benblaine.org</span>
          </a>
        </li>
      </ul>
    </article>
  );
}
