import Image from "next/image";
import { CoDesignDiagram } from "@/components/silicon/CoDesign";
import { DesignSpace } from "@/components/silicon/DesignSpace";
import { Offerings } from "@/components/silicon/Offerings";
import { DieVisual } from "@/components/silicon/fx/DieVisual";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { ProcessRail } from "@/components/silicon/fx/ProcessRail";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

const BALANCE = [
  {
    term: "Power",
    detail: "Use as little energy as possible for each token, for devices on a battery or racks with a power limit.",
  },
  { term: "Speed", detail: "Return each answer as quickly as possible." },
  { term: "Capacity", detail: "Hold as much context as possible on each chip." },
];

const WHY = [
  "Software is easy to copy. Once the weights or the code leave your hands, anyone who has them can run your model.",
  "A model built into a chip is different. The algorithm becomes circuitry, and silicon is very hard to reverse engineer. A design licence lets an AI lab ship its model in that form.",
  "It also saves power. Our chips use ten to a thousand times less power than conventional computers.",
];

const WHY_EFFICIENT = [
  "A conventional computer keeps memory in one place and compute in another, and moves data between them for every step of a model. A neuromorphic chip is built more like a brain. Memory sits next to the circuits that use it, and those circuits only work when there is something to compute.",
  "Each chip is also built for the models it runs, so no silicon is spent on work those models never do.",
];

const WHY_CHANGES = [
  "We settle that with you before the design is fixed. Together we decide which parts of the model are set in silicon and which stay open to change, so the chip fits the way you release models.",
];

export function SiliconPage() {
  return (
    <div className="min-h-dvh bg-si-bg text-si-fg">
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
                className="si-rise mt-5 text-[clamp(2.25rem,4.1vw,3.6rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance text-si-paper"
                style={{ animationDelay: "0.08s" }}
              >
                Aercrist turns large language models into chips that are far more efficient than conventional computers, and harder to copy.
              </h1>
              <p
                className="si-rise mt-8 max-w-[40rem] border-l-2 border-si-cta pl-4 text-[clamp(1.25rem,2.1vw,1.75rem)] font-normal leading-snug text-balance text-si-paper"
                style={{ animationDelay: "0.18s" }}
              >
                Our chips use ten to a thousand times less power.
              </p>
              <p
                className="si-rise mt-5 max-w-[65ch] text-pretty text-lg leading-relaxed text-si-mist"
                style={{ animationDelay: "0.26s" }}
              >
                We design brain-inspired neuromorphic chips for transformers and large language models,
                for the AI labs that build them and the teams that run them.
              </p>
              <div className="si-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
                <a
                  href="#interest"
                  className="si-border-beam si-cta-glow inline-flex min-h-11 items-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Register interest
                </a>
                <a
                  href="#design-space"
                  className="group inline-flex min-h-11 items-center gap-2 border border-si-hair px-5 py-2.5 text-sm text-si-paper transition-colors duration-200 hover:border-si-teal"
                >
                  Explore the design space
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
              <p
                className="si-rise mt-10 flex items-center gap-3 text-sm text-si-mist"
                style={{ animationDelay: "0.42s" }}
              >
                <span aria-hidden className="h-px w-8 shrink-0 bg-si-teal/50" />
                Our team has taped out three neuromorphic chips.
              </p>
            </div>
            <div className="relative z-0 mt-10 min-w-0 lg:absolute lg:inset-y-0 lg:right-[calc(50%-50vw+1.25rem-4.7vw)] lg:mt-0 lg:w-[51vw] lg:max-w-[72rem]">
              <DieVisual />
            </div>
          </Shell>
        </PauseScope>
      </section>

      <section id="what" className="relative scroll-mt-24 overflow-hidden border-t border-si-hair bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-70" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="01" tone="dark">
              What we do
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Three ways to work with us.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              AI labs come to us to design a chip around their model, or to license a design that
              protects it. Teams that run models come to us for chips.
            </p>
          </Reveal>
          <Offerings />
        </Shell>
      </section>

      <section id="design-space" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="min-w-0 lg:col-span-5">
              <Reveal>
                <Eyebrow index="02">The design space</Eyebrow>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className={h2Class}>Every chip is a balance.</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
                  Power, speed and context capacity compete for the same silicon. More of one means
                  less of the others, so every chip is a choice about where to sit between them.
                </p>
              </Reveal>
              <Reveal delay={0.14}>
                <dl className="mt-8 grid max-w-[65ch] gap-4 border-t border-si-line pt-6">
                  {BALANCE.map((item) => (
                    <div key={item.term} className="grid gap-1 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-si-accent sm:pt-0.5">
                        {item.term}
                      </dt>
                      <dd className="text-sm leading-relaxed text-si-muted">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <div className="mt-10 min-w-0 lg:col-span-7 lg:mt-0">
              <Reveal delay={0.12}>
                <DesignSpace />
              </Reveal>
            </div>
          </div>
        </Shell>
      </section>

      <section id="how" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="03" tone="dark">
              How it works
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>We co-design from the model to the silicon.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              Most models run on chips that were designed before the model existed. We design the
              model and the chip together, with your team, so each one fits the other.
            </p>
          </Reveal>
          <CoDesignDiagram />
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
                <Eyebrow index="04">Questions</Eyebrow>
                <h2 className={h2Class}>Why put a model in silicon?</h2>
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
                What makes a neuromorphic chip efficient?
              </h3>
              <div className="mt-6 max-w-[65ch] space-y-5 text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                {WHY_EFFICIENT.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <hr className="my-12 border-si-line" />
              <h3 className="max-w-[20em] text-2xl font-light tracking-[-0.02em] text-balance text-si-fg md:text-3xl">
                What happens when the model changes?
              </h3>
              <div className="mt-6 max-w-[65ch] space-y-5 text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                {WHY_CHANGES.map((paragraph) => (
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
                <Eyebrow index="05" tone="dark">
                  Contact
                </Eyebrow>
                <h2 className={h2Class}>Tell us what you run.</h2>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist md:text-lg">
                  Tell us which models you run, where they run, and what matters most: power, speed
                  or context capacity. We would like to hear from AI labs that want their models in
                  silicon, from teams that need chips, and from investors in AI hardware.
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
                        ben@aercrist.com
                      </a>
                    </div>
                  </div>
                  <a
                    href={MAILTO}
                    className="si-border-beam si-cta-glow mt-5 inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                  >
                    Email Ben
                  </a>
                  <a href="/about" className="mt-3 block text-center text-sm text-si-mist hover:text-si-paper">
                    About Ben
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
