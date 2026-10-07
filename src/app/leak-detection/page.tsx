import type { Metadata } from "next";
import Image from "next/image";
import { Mark, type MarkName } from "@/components/silicon/Mark";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { BEN_EMAIL, mailBen } from "@/lib/silicon/contact";

const TITLE = "Acoustic gas-leak detection";
const DESCRIPTION =
  "A drone that hears a gas leak and pinpoints it in flight. Acoustic leak detection for pipeline, midstream, LNG and upstream operators, with the AI running on board.";
const URL = "https://aercrist.com/leak-detection";
const CARD = {
  url: "/aercrist-leak-card.jpg",
  width: 1200,
  height: 630,
  alt: "Aercrist: a drone that hears a gas leak and pinpoints it in flight",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    siteName: "Aercrist",
    title: `${TITLE} | Aercrist`,
    description: DESCRIPTION,
    url: URL,
    images: [CARD],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Aercrist`,
    description: DESCRIPTION,
    images: [CARD.url],
  },
};

const PILOT_MAIL = mailBen("Aercrist: leak detection pilot");

const STEPS: { title: string; body: string; mark: MarkName }[] = [
  {
    title: "Listen",
    mark: "wave",
    body: "An array of ultrasonic microphones under the drone picks up the hiss of escaping gas. Because it listens rather than looks, it works for any gas under pressure, and it doesn't need the temperature contrast that optical gas imaging relies on.",
  },
  {
    title: "Locate on board",
    mark: "compass",
    body: "The AI model on the chip separates the leak from the drone's own rotor noise and from wind, and works out which direction the sound is coming from. Bearings taken from several points along the flight give the leak's location.",
  },
  {
    title: "Report",
    mark: "packet",
    body: "The drone marks the leak on the map and sends an alert with a confidence score, plus a short clip of the sound for an operator to check.",
  },
];

const WHY = [
  {
    title: "Works without a network",
    body: "The drone sends what it found, not hours of recordings, so it works over a thin radio link or where there is no coverage at all.",
  },
  {
    title: "Confirm on the spot",
    body: "Because the drone knows about a suspected leak while it is still in the air, it can check it again from another angle before anyone drives out.",
  },
  {
    title: "Longer flights",
    body: "Processing on a low-power chip leaves more of the battery for flying, so one flight covers more pipe.",
  },
];

const WHO = [
  { title: "Pipeline operators", body: "Surveys along long lines and rights-of-way." },
  { title: "Midstream", body: "Compressor and metering stations." },
  { title: "LNG", body: "Liquefaction and regasification plants, with dense pipework." },
  { title: "Upstream", body: "Well pads and gathering lines." },
];

export default function LeakDetectionPage() {
  return (
    <div className="min-h-dvh bg-si-bg text-si-fg">
      <section className="relative overflow-hidden bg-si-night pt-24 text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(ellipse_at_top,rgba(0,190,117,0.18),transparent_68%)]"
        />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="relative py-10 md:py-16 lg:py-20">
          <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="min-w-0 lg:col-span-6">
              <p className="si-rise font-mono text-[11px] uppercase tracking-[0.22em] text-si-teal">
                Gas-leak detection
              </p>
              <h1
                className="si-rise mt-5 text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.03em] text-balance text-si-paper"
                style={{ animationDelay: "0.08s" }}
              >
                A drone that hears a gas leak and pinpoints it in flight.
              </h1>
              <p
                className="si-rise mt-8 max-w-[40rem] border-l-2 border-si-cta pl-4 text-[clamp(1.15rem,1.9vw,1.5rem)] leading-snug text-balance text-si-paper"
                style={{ animationDelay: "0.18s" }}
              >
                For pipeline, midstream, LNG and upstream operators.
              </p>
              <p
                className="si-rise mt-5 max-w-[60ch] text-pretty text-lg leading-relaxed text-si-mist"
                style={{ animationDelay: "0.26s" }}
              >
                Gas escaping under pressure makes a hiss that extends well above the range of human
                hearing. A microphone array on the drone picks it up, and an AI model running on an
                Aercrist chip locates the source while the drone is still on site.
              </p>
              <div className="si-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.34s" }}>
                <a
                  href={PILOT_MAIL}
                  className="si-border-beam si-cta-glow inline-flex min-h-11 items-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Discuss a field pilot
                </a>
                <a
                  href="#how"
                  className="inline-flex min-h-11 items-center gap-2 border border-si-hair px-5 py-2.5 text-sm text-si-paper transition-colors duration-200 hover:border-si-teal"
                >
                  How it works
                </a>
              </div>
            </div>
            <figure className="si-rise mt-12 min-w-0 lg:col-span-6 lg:mt-0" style={{ animationDelay: "0.2s" }}>
              <div className="relative border border-si-hair p-1.5">
                <Ticks />
                <Image
                  src="/silicon/gallery/leak-detection.jpg"
                  alt="Illustration of a drone with a microphone array beside a gas pipeline at dusk"
                  width={1248}
                  height={832}
                  priority
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-xs text-si-mist">Illustration.</figcaption>
            </figure>
          </div>
        </Shell>
      </section>

      <section id="how" className="relative scroll-mt-24 bg-si-bg text-si-fg">
        <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="01">How it works</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Listen, locate, report.</h2>
          </Reveal>
          <ol className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex min-w-0 flex-col border border-si-line bg-white p-5 sm:p-6">
                <Ticks className="text-si-accent/60" />
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-12 items-center justify-center border border-si-line bg-si-bg text-si-accent">
                    <Mark name={step.mark} className="size-6" />
                  </span>
                  <span className="font-mono text-xs tracking-[0.16em] text-si-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-medium text-si-fg">{step.title}</h3>
                <p className="mt-3 text-pretty text-sm leading-relaxed text-si-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Shell>
      </section>

      <section className="relative overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="py-16 md:py-24 lg:py-32">
          <Reveal>
            <Eyebrow index="02" tone="dark">
              Why on board
            </Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className={h2Class}>Why the AI flies with the drone.</h2>
          </Reveal>
          <ul className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
            {WHY.map((item) => (
              <li key={item.title} className="relative min-w-0 border border-si-hair bg-si-night-2 p-5 sm:p-6">
                <Ticks />
                <h3 className="text-lg font-medium text-si-paper">{item.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-si-mist">{item.body}</p>
              </li>
            ))}
          </ul>
        </Shell>
      </section>

      <section className="relative bg-si-bg text-si-fg">
        <Shell className="py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Reveal>
                <Eyebrow index="03">Who it is for</Eyebrow>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className={h2Class}>Operators of gas infrastructure.</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-[50ch] text-pretty text-base leading-relaxed text-si-muted">
                  We fit the system to the drones your inspection team already flies, so it adds to the
                  surveys you run today.
                </p>
              </Reveal>
            </div>
            <dl className="mt-10 border-t border-si-line lg:col-span-7 lg:mt-2">
              {WHO.map((item) => (
                <div key={item.title} className="grid gap-1 border-b border-si-line py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="font-medium text-si-fg">{item.title}</dt>
                  <dd className="text-si-muted">{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Shell>
      </section>

      <section id="pilot" className="relative scroll-mt-24 overflow-hidden bg-si-night text-si-paper">
        <div aria-hidden className="si-blueprint pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(ellipse_at_bottom,rgba(0,190,117,0.2),transparent_70%)]"
        />
        <div aria-hidden className="si-grain pointer-events-none absolute inset-0" />
        <Shell className="relative py-16 md:py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="min-w-0 lg:col-span-7">
              <Eyebrow index="04" tone="dark">
                Field pilot
              </Eyebrow>
              <h2 className={h2Class}>Run a field pilot with us.</h2>
              <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-mist md:text-lg">
                We are looking for operators to run a first field pilot. A pilot covers one site: we
                agree which assets to survey, fly them with your team, and compare what the system finds
                with your current surveys. Test results and sensor specifications are shared one-to-one
                under NDA.
              </p>
            </div>
            <div className="mt-10 min-w-0 lg:col-span-5 lg:mt-0">
              <article className="relative border border-si-hair bg-si-night-2/80 p-5">
                <Ticks />
                <h3 className="text-xl font-medium text-si-paper">Talk to Ben</h3>
                <p className="mt-2 text-sm leading-relaxed text-si-mist">
                  Tell him which assets you survey today, how you survey them, and which drones your
                  team flies.
                </p>
                <a
                  href={PILOT_MAIL}
                  className="si-border-beam si-cta-glow mt-5 inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink"
                >
                  Discuss a field pilot
                </a>
                <a
                  href={PILOT_MAIL}
                  className="mt-3 flex min-h-11 items-center justify-center text-sm text-si-teal underline-offset-4 hover:underline"
                >
                  {BEN_EMAIL}
                </a>
              </article>
            </div>
          </div>
        </Shell>
      </section>
    </div>
  );
}
