import Image from "next/image";
import Link from "next/link";
import { Markets } from "@/components/silicon/Markets";
import { Mark } from "@/components/silicon/Mark";
import { ProductVisual } from "@/components/silicon/ProductVisual";
import { UseCaseCarousel } from "@/components/silicon/UseCaseCarousel";
import { DieVisual } from "@/components/silicon/fx/DieVisual";
import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { ProcessRail } from "@/components/silicon/fx/ProcessRail";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { BEN_EMAIL, mailBen } from "@/lib/silicon/contact";
import { HOME_FAQ } from "@/lib/silicon/faq";
import { HOME_IDEAS } from "@/lib/silicon/ideas";

function Arrow({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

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
                className="si-rise mt-5 text-[clamp(2.6rem,5.2vw,4.5rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance text-si-paper"
                style={{ animationDelay: "0.08s" }}
              >
                Custom AI chips, <span className="whitespace-nowrap text-si-cta">10–1,000×</span> more
                efficient than <span className="whitespace-nowrap">general-purpose</span> processors.
              </h1>
              <p
                className="si-rise mt-8 max-w-[40rem] border-l-2 border-si-cta pl-4 text-[clamp(1.25rem,2.1vw,1.75rem)] font-normal leading-snug text-balance text-si-paper"
                style={{ animationDelay: "0.18s" }}
              >
                Replace the GPU, CPU or AI module running your model with a chip designed around it.
              </p>
              <p
                className="si-rise mt-5 max-w-[65ch] text-pretty text-lg leading-relaxed text-si-mist"
                style={{ animationDelay: "0.26s" }}
              >
                We design the neural network and the chip together, around your sensors and your model,
                and take it from a first demo on your data to a custom chip made at a commercial foundry.
                Our first markets are drones and other aircraft, where every watt and gram counts, and
                acoustic <span className="whitespace-nowrap">gas-leak</span> detection.
              </p>
              <div className="si-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
                <a
                  href={mailBen("Aercrist: chip project")}
                  className="si-border-beam si-cta-glow inline-flex min-h-11 items-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Talk to Ben about a chip
                </a>
                <a
                  href="#product"
                  className="group inline-flex min-h-11 items-center gap-2 border border-si-hair px-5 py-2.5 text-sm text-si-paper transition-colors duration-200 hover:border-si-teal"
                >
                  How it works
                  <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none" />
                </a>
              </div>
              <p className="si-rise mt-6 max-w-[60ch] text-xs leading-relaxed text-si-mist" style={{ animationDelay: "0.42s" }}>
                Efficiency is energy per inference, compared with a general-purpose processor running the
                same model.{" "}
                <a href="#efficiency" className="text-si-teal underline-offset-4 hover:underline">
                  How we measure it
                </a>
              </p>
            </div>
            <div className="relative z-0 mt-10 min-w-0 lg:absolute lg:inset-y-0 lg:right-[calc(50%-50vw+1.25rem-4.7vw)] lg:mt-0 lg:w-[51vw] lg:max-w-[72rem]">
              <DieVisual />
            </div>
          </Shell>
        </PauseScope>
      </section>

      <ProductVisual />

      <section id="fits" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="02">Where it fits</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>What changes when the AI runs on the device.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
              A custom chip pays off wherever a model runs all the time on a tight power or cost budget:
              on a battery, far from a network, or across thousands of units. Swipe, or use the arrows or
              your keyboard, to see more.
            </p>
          </Reveal>
          <div className="mt-10 min-w-0">
            <UseCaseCarousel items={HOME_IDEAS} label="Where a custom chip fits" tone="light" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="text-xs text-si-muted">Images are illustrations.</p>
            <Link
              href="/applications"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-si-accent underline-offset-4 hover:underline"
            >
              See all applications
              <span aria-hidden>→</span>
            </Link>
          </div>
        </Shell>
      </section>

      <section id="markets" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="03" tone="dark">
              First markets
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Where we&apos;re starting.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              A custom chip pays off most where size, weight and power are tightest, which is why our
              first two markets are on aircraft.
            </p>
          </Reveal>
          <Markets />
        </Shell>
      </section>

      <section id="team" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="04">Team and results</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Who you work with.</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <article className="relative flex min-w-0 flex-col border border-si-line bg-white p-5 sm:p-6">
              <Ticks className="text-si-accent/60" />
              <div className="flex items-center gap-4">
                <Image
                  src="/images/ben-blaine-headshot.png"
                  alt="Ben Blaine"
                  width={320}
                  height={320}
                  sizes="80px"
                  className="aspect-square w-16 shrink-0 object-cover sm:w-20"
                />
                <div className="min-w-0">
                  <h3 className="text-xl font-medium text-si-fg">Ben Blaine</h3>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-si-accent">Founder</p>
                </div>
              </div>
              <p className="mt-5 text-pretty text-sm leading-relaxed text-si-muted">
                Ben runs Aercrist and is your contact from the first email to delivery. He founded
                Neurabuild, which turns research into products, and was on the founding teams of
                SnapScan, OfferZen and MoneyBadger.
              </p>
              <Link
                href="/about"
                className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-sm font-medium text-si-accent underline-offset-4 hover:underline"
              >
                About Ben
                <span aria-hidden>→</span>
              </Link>
            </article>

            <article className="relative flex min-w-0 flex-col border border-si-line bg-white p-5 sm:p-6">
              <Ticks className="text-si-accent/60" />
              <span className="inline-flex size-12 items-center justify-center border border-si-line bg-si-bg text-si-accent">
                <Mark name="die" className="size-6" />
              </span>
              <h3 className="mt-4 text-xl font-medium text-si-fg">Chip design team</h3>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-si-muted">
                Specialist engineers in low-power AI hardware. They design the neural network and the
                chip together, for platforms where every milliwatt and gram counts: small drones,
                gliders, satellites and remote sensors. They work on each project under contract to
                Aercrist, so you deal with one company.
              </p>
            </article>

            <article className="relative flex min-w-0 flex-col overflow-hidden border border-si-hair bg-si-night p-5 text-si-paper sm:p-6">
              <div aria-hidden className="si-blueprint-fine pointer-events-none absolute inset-0 opacity-70" />
              <Ticks />
              <span className="relative inline-flex size-12 items-center justify-center border border-si-hair bg-si-night-2 text-si-teal">
                <Mark name="board" className="size-6" />
              </span>
              <h3 className="relative mt-4 text-xl font-medium text-si-paper">Technical briefing</h3>
              <p className="relative mt-3 text-pretty text-sm leading-relaxed text-si-mist">
                The measured results behind the 10–1,000×: flight tests, power draw and chip
                specifications, shared one-to-one under NDA. We take your engineers through them and
                introduce the design team.
              </p>
              <a
                href={mailBen("Aercrist: technical briefing")}
                className="si-border-beam si-cta-glow relative mt-auto inline-flex min-h-11 items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink max-lg:mt-6"
              >
                Ask for the briefing
              </a>
            </article>
          </div>
        </Shell>
      </section>

      <section id="process" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="05" tone="dark">
              How we work
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Field-tested before it is fabricated.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist">
              Each phase ends with something you can test, so you decide whether to continue with the
              evidence in hand.
            </p>
          </Reveal>
          <ProcessRail />
        </Shell>
      </section>

      <section id="faq" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <Shell className="py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-5 lg:self-stretch">
              <div
                aria-hidden
                className="pointer-events-none absolute top-0 -right-8 hidden h-full w-px bg-si-line lg:block"
              />
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Eyebrow index="06">Questions</Eyebrow>
                <h2 className={h2Class}>What engineers ask first.</h2>
              </div>
            </div>
            <div className="mt-8 lg:col-span-7 lg:mt-2">
              <div className="max-w-[65ch] divide-y divide-si-line">
                {HOME_FAQ.map((item) => (
                  <div key={item.id} id={item.id} className="scroll-mt-28 py-8 first:pt-0 last:pb-0">
                    <h3 className="text-2xl font-light tracking-[-0.02em] text-balance text-si-fg">
                      {item.q}
                    </h3>
                    <p className="mt-4 text-pretty text-base leading-relaxed text-si-muted md:text-lg md:leading-8">
                      {item.a}
                    </p>
                    {item.source ? (
                      <p className="mt-3 text-sm text-si-muted">
                        Source:{" "}
                        <a
                          href={item.source.href}
                          className="text-si-accent underline-offset-4 hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.source.label}
                        </a>
                      </p>
                    ) : null}
                  </div>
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
                <h2 className={h2Class}>Tell us what you&apos;re building.</h2>
                <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist md:text-lg">
                  Say what it is, which sensors it carries, and what it needs to do on the device. If you
                  run pipelines or gas plants and want to talk about leak detection, or you invest in
                  hardware companies, Ben would like to hear from you too.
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
                        href={mailBen()}
                        className="mt-1 inline-flex min-h-11 items-center text-sm text-si-teal underline-offset-4 hover:underline"
                      >
                        {BEN_EMAIL}
                      </a>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-si-mist">
                    Ben reads and answers every email himself.
                  </p>
                  <a
                    href={mailBen()}
                    className="si-border-beam si-cta-glow mt-5 inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                  >
                    Email Ben
                  </a>
                  <a
                    href="/aercrist-overview.pdf"
                    className="mt-3 flex min-h-11 items-center justify-center gap-2 text-sm text-si-mist underline-offset-4 hover:text-si-paper hover:underline"
                  >
                    One-page overview (PDF)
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
