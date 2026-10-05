import Image from "next/image";
import { ProductVisual } from "@/components/silicon/ProductVisual";
import { SensorBrowser } from "@/components/silicon/SensorBrowser";
import { UseCaseCarousel } from "@/components/silicon/UseCaseCarousel";
import { IndustriesGrid } from "@/components/silicon/UseCases";
import { WhereBento } from "@/components/silicon/WhereBento";
import { DieVisual } from "@/components/silicon/fx/DieVisual";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { ProcessRail } from "@/components/silicon/fx/ProcessRail";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";

const MAILTO = "mailto:info@aercrist.com?subject=Aercrist";

const WHY = [
  "A mainstream AI chip is built to run many kinds of model for many kinds of customer. That flexibility costs power, space and money on every unit.",
  "A custom chip is built for one job: your model, your sensors, your decision. Because it only does what that job needs, it can use less power, cost less per unit and take up less space once it is made in volume. Because it is designed to your specification, you own it, and you do not depend on another company's product plans.",
  "A custom chip makes sense when the job is clear and you will build many units. The first two steps check that before the chip is designed.",
];

const WHY_AGEING = [
  "The prototype board in step 2 settles the job on your real machine, with your data, before the chip design is frozen.",
];

export function SiliconPage() {
  return (
    <div className="min-h-dvh bg-si-bg text-si-fg">
      <header className="fixed top-0 z-50 flex w-full items-center justify-between border-b border-si-hair bg-si-night/90 px-5 py-3 backdrop-blur-md">
        <a href="#top" className="inline-flex items-center">
          <Image
            src="/images/aercrist-logo.png"
            alt="Aercrist"
            width={1355}
            height={528}
            priority
            className="h-8 w-auto md:h-9"
          />
        </a>
        <a href={MAILTO} className="text-sm text-si-teal hover:underline">
          Email Ben
        </a>
      </header>
      <section id="top" className="relative scroll-mt-24 overflow-hidden bg-si-night pt-24 text-si-paper">
        <PauseScope className="relative">
          <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(ellipse_at_top,rgba(0,190,117,0.18),transparent_68%)]"
          />
          <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
          <Shell className="relative py-10 md:py-16 lg:py-20">
            <div className="relative z-10 min-w-0 lg:w-[56%] lg:py-4 xl:w-[60%]">
              <p className="si-rise flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-si-teal">
                <Image
                  src="/favicon.png"
                  alt=""
                  width={32}
                  height={32}
                  className="size-5"
                />
                Aercrist
              </p>
              <h1
                className="si-rise mt-5 text-[clamp(2.6rem,5.2vw,4.5rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance text-si-paper"
                style={{ animationDelay: "0.08s" }}
              >
                We <span className="whitespace-nowrap">custom-develop</span> AI chips that run at the edge, offline and at ultra-low power.
              </h1>
              <p
                className="si-rise mt-8 max-w-[40rem] border-l-2 border-si-cta pl-4 text-[clamp(1.25rem,2.1vw,1.75rem)] font-normal leading-snug text-balance text-si-paper"
                style={{ animationDelay: "0.18s" }}
              >
                Ten to a thousand times efficiency gains over general-purpose processors.
              </p>
              <p
                className="si-rise mt-5 max-w-[65ch] text-pretty text-lg leading-relaxed text-si-mist"
                style={{ animationDelay: "0.26s" }}
              >
                We co-develop each chip with you, from a prototype board to a custom chip you own.
              </p>
              <div className="si-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
                <a
                  href={MAILTO}
                  className="si-border-beam si-cta-glow inline-flex min-h-11 items-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Talk to us about a chip
                </a>
                <a
                  href="#ideas"
                  className="group inline-flex min-h-11 items-center gap-2 border border-si-hair px-5 py-2.5 text-sm text-si-paper transition-colors duration-200 hover:border-si-teal"
                >
                  See use-case ideas
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden
                  >
                    <path d="M4 12h16M14 6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </div>
            <div className="relative z-0 mt-10 min-w-0 lg:absolute lg:inset-y-0 lg:right-[calc(50%-50vw+1.25rem-4.7vw)] lg:mt-0 lg:w-[51vw] lg:max-w-[72rem]">
              <DieVisual />
            </div>
          </Shell>
        </PauseScope>
      </section>

      <ProductVisual />

      <section id="where" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="02">Where it runs</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Where Aercrist runs.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
              A custom chip fits wherever a machine has to decide on its own, on very little power.
            </p>
          </Reveal>
          <WhereBento />
          <p className="mt-4 text-xs text-si-muted">Images are illustrations.</p>
          <details className="group relative mt-8 border border-si-line bg-white">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-left text-si-fg hover:bg-si-bg [&::-webkit-details-marker]:hidden [&::marker]:content-none">
              <span className="font-mono text-sm tracking-normal text-si-fg">
                See all industries and the sensors they use
              </span>
              <span className="relative inline-flex size-4 shrink-0" aria-hidden>
                <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none" />
              </span>
            </summary>
            <div className="border-t border-si-line px-4 pt-5 pb-6">
              <p className="max-w-[65ch] text-pretty leading-relaxed text-si-muted">
                This table lists industries where a custom chip could help, with the sensors a machine in that industry typically carries.
              </p>
              <IndustriesGrid />
            </div>
          </details>
        </Shell>
      </section>

      <section id="ideas" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="03" tone="dark">
              Use-case ideas
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Where a custom chip could help.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              These are ideas to show the range, not customer projects. Swipe, or use the arrows or
              your keyboard, to see more.
            </p>
          </Reveal>
          <div className="mt-10 min-w-0">
            <UseCaseCarousel />
          </div>
          <p className="mt-4 text-xs text-si-mist">Images are illustrations.</p>
        </Shell>
      </section>

      <SensorBrowser />

      <section id="codevelop" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="05" tone="dark">
              How we work together
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>We co-develop the chip with you.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              We work with your engineering team from the first conversation to the finished chip.
              Each chip is designed for one job on one machine.
            </p>
          </Reveal>
          <ProcessRail />
        </Shell>
      </section>

      <section id="why" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <Shell className="py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-5 lg:self-stretch">
              <div
                aria-hidden
                className="pointer-events-none absolute top-0 -right-8 hidden h-full w-px bg-si-line lg:block"
              />
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Eyebrow index="06">Questions</Eyebrow>
                <h2 className={h2Class}>Why a custom chip rather than a mainstream AI chip?</h2>
              </div>
            </div>
            <div className="mt-8 lg:col-span-7 lg:mt-2">
              <div className="max-w-[65ch] space-y-5 text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                {WHY.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <hr className="my-12 border-si-line" />
              <h3 className="max-w-[20em] text-2xl font-light tracking-[-0.02em] text-balance text-si-fg md:text-3xl">
                Does a fixed chip go out of date when AI models change?
              </h3>
              <div className="mt-6 max-w-[65ch] space-y-5 text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                {WHY_AGEING.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </Shell>
      </section>

      <section id="contact" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(ellipse_at_bottom,rgba(0,190,117,0.2),transparent_70%)]"
        />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <PauseScope>
          <Shell className="relative py-16 md:py-24 lg:py-32">
            <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-16">
              <div className="min-w-0 lg:col-span-7">
                <Eyebrow index="07" tone="dark">
                  Contact
                </Eyebrow>
                <h2 className={h2Class}>Tell us about your machine.</h2>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist md:text-lg">
                  Tell us what it is, what it has to decide, and which sensors it has, and we will start
                  with step 1. If you invest in hardware companies and think this could help one of them,
                  we would like to hear from you too.
                </p>
              </div>
              <div className="mt-10 min-w-0 lg:col-span-5 lg:mt-0">
                <article className="relative border border-si-hair bg-si-night-2/80 p-5">
                  <Ticks />
                  <div className="flex items-center gap-4">
                    <Image
                      src="/images/ben-blaine-headshot.png"
                      alt="Ben Blaine"
                      width={320}
                      height={320}
                      sizes="96px"
                      className="aspect-square w-20 shrink-0 object-cover sm:w-24"
                    />
                    <div className="min-w-0">
                      <h3 className="text-xl font-medium text-si-paper">Ben Blaine</h3>
                      <p className="mt-1 font-mono text-xs tracking-[0.16em] text-si-teal">Founder</p>
                      <a
                        href={MAILTO}
                        className="mt-1 inline-flex min-h-11 items-center text-sm text-si-teal underline-offset-4 hover:underline"
                      >
                        info@aercrist.com
                      </a>
                    </div>
                  </div>
                  <a
                    href={MAILTO}
                    className="si-border-beam si-cta-glow mt-5 inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                  >
                    Email Ben
                  </a>
                </article>
              </div>
            </div>
          </Shell>
        </PauseScope>
      </section>
    </div>
  );
}
