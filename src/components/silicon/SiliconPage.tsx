import Image from "next/image";
import { CoDesignDiagram } from "@/components/silicon/CoDesign";
import { DesignSpace } from "@/components/silicon/DesignSpace";
import { Offerings } from "@/components/silicon/Offerings";
import { Pipeline } from "@/components/silicon/Pipeline";
import { DieVisual } from "@/components/silicon/fx/DieVisual";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { ProcessRail } from "@/components/silicon/fx/ProcessRail";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

const BALANCE = [
  { term: "Power", detail: "Each token costs as little energy as possible." },
  { term: "Speed", detail: "Each answer comes back as quickly as possible." },
  { term: "Capacity", detail: "Each core holds as much context as possible." },
];

const PROBLEMS = [
  {
    title: "AI costs too much power.",
    body: "A conventional computer moves data between memory and processor at every step of a model. Our cores keep memory next to the circuits that use it, and those circuits work only when there is something to compute.",
  },
  {
    title: "Models are easy to copy.",
    body: "Weights and code can be copied once they leave your hands. Built into a core, the model becomes circuitry, and silicon is very hard to reverse engineer.",
  },
  {
    title: "Silicon takes years. Models take months.",
    body: "Most models run on hardware designed before the model existed, and by the time new hardware ships, the model has moved on. Our design pipeline delivers a new core every three months, built for your latest model.",
  },
];

const CADENCE = [
  { term: "Every three months", detail: "A new core ships, built for your latest model." },
  { term: "Better each time", detail: "What we learn from each core shapes the next one." },
  { term: "A new balance", detail: "Shift power, speed and capacity with each new core." },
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
                className="si-rise mt-5 text-[clamp(2.75rem,5.6vw,4.75rem)] font-light leading-[1.02] tracking-[-0.035em] text-balance text-si-paper"
                style={{ animationDelay: "0.08s" }}
              >
                Cores built like a brain. <span className="block text-si-teal">Shipped like software.</span>
              </h1>
              <p
                className="si-rise mt-6 max-w-[27em] text-pretty text-[clamp(1.125rem,1.6vw,1.375rem)] leading-relaxed text-si-mist"
                style={{ animationDelay: "0.18s" }}
              >
                One core for your next model, or a design pipeline that delivers a new one every three
                months. Designed to use 10–1000x less power, and to make your model hard to
                copy.
              </p>
              <div className="si-rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: "0.26s" }}>
                <a
                  href="#interest"
                  className="si-border-beam si-cta-glow inline-flex min-h-11 items-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Register interest
                </a>
                <a
                  href="#production-line"
                  className="group inline-flex min-h-11 items-center gap-2 border border-si-hair px-5 py-2.5 text-sm text-si-paper transition-colors duration-200 hover:border-si-teal"
                >
                  See the design pipeline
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
                style={{ animationDelay: "0.34s" }}
              >
                <span aria-hidden className="h-px w-8 shrink-0 bg-si-teal/50" />
                The engineers behind Aercrist have taped out three neuromorphic AI cores. We&apos;re choosing our first design partner now.
              </p>
            </div>
            <div className="relative z-0 mt-10 min-w-0 lg:absolute lg:inset-y-0 lg:right-[calc(50%-50vw+1.25rem-4.7vw)] lg:mt-0 lg:w-[51vw] lg:max-w-[72rem]">
              <DieVisual />
            </div>
          </Shell>
        </PauseScope>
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
                <Eyebrow index="01">The problem</Eyebrow>
                <h2 className={h2Class}>Three problems, one answer.</h2>
              </div>
            </div>
            <div className="mt-8 lg:col-span-7 lg:mt-2">
              {PROBLEMS.map((problem, index) => (
                <div key={problem.title}>
                  {index > 0 ? <hr className="my-12 border-si-line" /> : null}
                  <h3 className="max-w-[20em] text-2xl font-light tracking-[-0.02em] text-balance text-si-fg md:text-3xl">
                    {problem.title}
                  </h3>
                  <p className="mt-6 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                    {problem.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Shell>
      </section>

      <section id="what" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-70" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="02" tone="dark">
              What we do
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Three ways to work together.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              We design neuromorphic cores for the AI labs that build large language models, and the
              teams that run them. Labs can choose a single run, or a design pipeline that delivers a new
              core every three months.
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
                <Eyebrow index="03">The design space</Eyebrow>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className={h2Class}>Every core is a balance.</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
                  Power, speed and context capacity compete for the same silicon. More of one means
                  less of the others. With a design pipeline, you can shift the balance with each new core.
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
            <Eyebrow index="04" tone="dark">
              How it works
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>From model to silicon.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              Each core is co-designed with your model, from the first study to tape-out.
            </p>
          </Reveal>
          <CoDesignDiagram />
          <ProcessRail />
        </Shell>
      </section>

      <section id="production-line" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-16">
            <div className="min-w-0 lg:col-span-6">
              <Reveal>
                <Eyebrow index="05">The design pipeline</Eyebrow>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className={h2Class}>A new core every three months.</h2>
              </Reveal>
            </div>
            <Reveal delay={0.1} className="min-w-0 lg:col-span-6">
              <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8 lg:mt-0">
                A single run takes one core from your model to silicon. A design pipeline keeps going:
                we overlap the work, so while one core ships, the next ones are already under way.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.12}>
            <Pipeline />
          </Reveal>
          <Reveal delay={0.16}>
            <dl className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
              {CADENCE.map((item) => (
                <div key={item.term} className="border-t border-si-line pt-5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-si-accent">{item.term}</dt>
                  <dd className="mt-2 max-w-[36ch] text-base leading-relaxed text-si-muted">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Shell>
      </section>

      <section id="contact" className="relative scroll-mt-24 overflow-hidden border-t border-si-hair bg-si-night text-si-paper">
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
                <Eyebrow index="06" tone="dark">
                  Contact
                </Eyebrow>
                <h2 className={h2Class}>Start with a conversation.</h2>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist md:text-lg">
                  Whether you build models, run them or invest in them, write to Ben. He reads every
                  message.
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
