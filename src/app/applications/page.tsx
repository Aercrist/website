import type { Metadata } from "next";
import Image from "next/image";
import { SensorBrowser } from "@/components/silicon/SensorBrowser";
import { IndustriesGrid } from "@/components/silicon/UseCases";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, h2Class } from "@/components/silicon/fx/chrome";
import { mailBen } from "@/lib/silicon/contact";
import { OTHER_IDEAS } from "@/lib/silicon/ideas";

export const metadata: Metadata = {
  title: "Applications",
  description:
    "Beyond drones and gas-leak detection: field sensors, buildings, wearables, industrial monitoring and space, and the sensors an Aercrist chip connects to.",
  alternates: { canonical: "https://aercrist.com/applications" },
};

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
            Other machines that run AI on very little power.
          </h1>
          <p
            className="si-rise mt-6 max-w-[65ch] text-pretty text-lg leading-relaxed text-si-mist"
            style={{ animationDelay: "0.18s" }}
          >
            Drones and gas-leak detection are our focus. The same approach, a neural network and a chip
            designed together and running next to the sensors, also fits machines that work far from a
            network or on a small battery. These are the places we think it fits next.
          </p>
        </Shell>
      </section>

      <section className="relative bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OTHER_IDEAS.map((idea) => (
              <li key={idea.id} id={idea.id} className="relative min-w-0 scroll-mt-24 border border-si-line bg-white">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={idea.image}
                    alt={idea.alt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h2 className="font-medium text-si-fg">{idea.title}</h2>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-si-muted">{idea.body}</p>
                </div>
              </li>
            ))}
          </ul>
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
            <a href={mailBen("Aercrist: other application")} className="text-si-accent underline-offset-4 hover:underline">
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
