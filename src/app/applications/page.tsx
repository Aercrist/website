import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SensorBrowser } from "@/components/silicon/SensorBrowser";
import { IndustriesGrid } from "@/components/silicon/UseCases";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, h2Class } from "@/components/silicon/fx/chrome";
import { mailBen } from "@/lib/silicon/contact";
import { DRONE_IDEAS, OTHER_IDEAS, type Idea } from "@/lib/silicon/ideas";

export const metadata: Metadata = {
  title: "Applications",
  description:
    "Where a custom AI chip fits: drones and other aircraft, gas-leak detection, field sensors, wearables, industrial monitoring, robotics and space, and the sensors the chip connects to.",
  alternates: { canonical: "https://aercrist.com/applications" },
};

const GROUPS = [
  {
    id: "drones",
    title: "Drones and other aircraft",
    note: "Our first market, along with acoustic gas-leak detection.",
    items: DRONE_IDEAS,
  },
  {
    id: "other",
    title: "Other machines",
    note: "Places the same approach fits next.",
    items: OTHER_IDEAS,
  },
];

function IdeaCard({ idea }: { idea: Idea }) {
  return (
    <li id={idea.id} className="relative flex min-w-0 scroll-mt-24 flex-col border border-si-line bg-white">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={idea.image}
          alt={idea.alt}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-medium text-si-fg">{idea.title}</h3>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-si-muted">{idea.body}</p>
        {idea.link ? (
          <Link
            href={idea.link.href}
            className="mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-medium text-si-accent underline-offset-4 hover:underline"
          >
            {idea.link.label}
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
    </li>
  );
}

export default function ApplicationsPage() {
  return (
    <div className="min-h-dvh bg-si-bg text-si-fg">
      <section className="relative overflow-hidden bg-si-night pt-24 text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="relative py-10 md:py-16 lg:py-20">
          <p className="si-rise font-mono text-[11px] uppercase tracking-[0.22em] text-si-teal">Applications</p>
          <h1
            className="si-rise mt-5 max-w-[16em] text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.03em] text-balance text-si-paper"
            style={{ animationDelay: "0.08s" }}
          >
            Where a custom AI chip fits.
          </h1>
          <p
            className="si-rise mt-6 max-w-[65ch] text-pretty text-lg leading-relaxed text-si-mist"
            style={{ animationDelay: "0.18s" }}
          >
            Anywhere a device has to run AI on very little power, far from a network. We are starting
            with drones, other aircraft and acoustic gas-leak detection, where size, weight and power are
            tightest.
          </p>
        </Shell>
      </section>

      <section className="relative bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24">
          {GROUPS.map((group, index) => (
            <div key={group.id} id={group.id} className={index > 0 ? "mt-16 scroll-mt-24" : "scroll-mt-24"}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-2xl font-light tracking-[-0.02em] text-si-fg md:text-3xl">{group.title}</h2>
                <p className="text-sm text-si-muted">{group.note}</p>
              </div>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} />
                ))}
              </ul>
            </div>
          ))}
          <p className="mt-4 text-xs text-si-muted">Images are illustrations.</p>

          <div className="mt-16">
            <Reveal>
              <Eyebrow>Industries</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className={h2Class}>Industries and the sensors they use.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
                The sensors a machine in each industry typically carries, and so what a chip for it would
                need to read.
              </p>
            </Reveal>
            <IndustriesGrid />
          </div>

          <p className="mt-12 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
            Building one of these?{" "}
            <a href={mailBen("Aercrist: chip project")} className="text-si-accent underline-offset-4 hover:underline">
              Ben would like to hear about it
            </a>
            .
          </p>
        </Shell>
      </section>

      <div className="border-t border-si-line">
        <SensorBrowser />
      </div>
    </div>
  );
}
