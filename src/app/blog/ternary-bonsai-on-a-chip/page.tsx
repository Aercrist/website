import type { Metadata } from "next";
import Link from "next/link";
import { D } from "../ternary-bonsai-lane-asap7/data";
import { EnergyBars, KIND } from "../ternary-bonsai-lane-asap7/figures";
import "../post.css";
import "../note.css";

/* A short companion to the technical note on the Ternary Bonsai lane. Every number comes from the
   note's ./data.ts (scripts/export_bonsai_note.py, Aercrist/bonsai27-core-study); the note is the
   evidence and says how each one was measured. */

const URL = "https://aercrist.com/blog/ternary-bonsai-on-a-chip";
const PUBLISHED = "2026-11-29";
const NOTE = "/blog/ternary-bonsai-lane-asap7";
const STUDY = "https://github.com/Aercrist/bonsai27-core-study";
const MODEL = "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF";
const TITLE = "PrismML’s Ternary Bonsai is a chip waiting to happen";
const SUBTITLE = "A language model with no multipliers, and its weights in SRAM next to the logic";
const DESCRIPTION = `What Ternary Bonsai 2.5 27B looks like as silicon: its ternary arithmetic for one user at ${D.tokS} tokens per second fits in ${D.laneAreaMm2} mm² of logic, and with the weights in on-chip SRAM a token costs about ${D.eD2} mJ. A design study on an open 7 nm kit.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  // Preview only: remove this line at release, when the post is listed and goes in the sitemap.
  robots: { index: false },
  openGraph: {
    type: "article",
    siteName: "Aercrist",
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    publishedTime: `${PUBLISHED}T06:00:00.000Z`,
    authors: ["Ben Blaine"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: TITLE,
  alternativeHeadline: SUBTITLE,
  description: DESCRIPTION,
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  mainEntityOfPage: URL,
  image: `${URL}/opengraph-image`,
  author: { "@type": "Person", name: "Ben Blaine", url: "https://aercrist.com/about" },
  publisher: {
    "@type": "Organization",
    name: "Aercrist",
    url: "https://aercrist.com",
    logo: { "@type": "ImageObject", url: "https://aercrist.com/press/logos/aercrist-lockup-black.png" },
  },
};

export default function Page() {
  return (
    <article className="note">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <div className="note__col">
        <Link href="/blog" className="note__home">
          Aercrist · Blog
        </Link>
        <p className="note__meta">
          <time dateTime={PUBLISHED}>29 November 2026</time> · Ben Blaine
        </p>
        <h1>{TITLE}</h1>
        <p className="note__sub">{SUBTITLE}</p>
        <p className="note__made">
          AI coding agents wrote the RTL, the checks and this text, directed by
          Ben Blaine. Every number is listed with its source in a fact sheet in
          the study&apos;s repository, which is linked at the end.
        </p>

        <p>
          Picture a {D.params}-billion-parameter model answering one user at{" "}
          {D.tokS} tokens per second for about {D.eD2} mJ a token, on silicon
          where all of its ternary arithmetic fits in {D.laneAreaMm2} mm². This
          is what <a href={MODEL}>Ternary Bonsai 2.5 27B</a> from PrismML looks
          like when you lay its inner loop out as hardware. We did it on ASAP7,
          an open predictive 7 nm kit, so this is a design study and not a chip.
          But the shape of the chip is already clear, and it is a good one.
        </p>

        <h2>No multipliers</h2>
        <p>
          Ternary Bonsai stores almost every weight as{" "}
          <span className="note__nowrap">−1, 0 or +1</span>. Each of the{" "}
          {D.weightTerms} billion weight terms in a decoded token is therefore an
          add, a subtract or nothing at all. The inner loop has no multiplier in
          it. About a third of the weights, {D.zeroPct}%, are zero and add
          nothing at all, and the scales that remain are applied once per
          group of {D.groupWeights} rather than once per weight.
        </p>
        <p>
          We wrote that loop as a lane that takes {D.groupWeights} weights and{" "}
          {D.groupWeights} int8 activations on every clock, sums them in a
          carry-save tree, and hands four sums to the next stage. Then we placed
          and routed it. The reloadable lane closes at {D.r2Ps} ps in{" "}
          {D.r2Area} µm² of standard cells, and our reference for it matched
          PrismML&apos;s own compiled kernel on {D.kSums} sums. A model this big
          whose arithmetic needs no multiplier turns that arithmetic into
          something small and cheap.
        </p>

        <h2>The arithmetic all but disappears</h2>
        <p>
          Size a design for one user at {D.tokS} tokens per second, a design
          point we chose, and the whole ternary workload of the model runs on{" "}
          {D.lanesR1} of those lanes, in {D.laneAreaMm2} mm² of logic. Add the
          multipliers for the scales, attention and the DeltaNet state, and all
          the logic we counted totals {D.aD1} mm².
        </p>
        <p>
          Nearly all of the energy and area is memory. A chip for Ternary Bonsai
          is a memory chip with a sliver of logic in it, so the real design
          question is where the weights live.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__scroll" tabIndex={0}>
            <EnergyBars />
          </div>
          <ul className="note__legend" aria-label="Kinds of energy">
            {KIND.map((k) => (
              <li key={k.id}>
                <span className="note__swatch" style={{ background: k.color }} aria-hidden />
                {k.label}
              </li>
            ))}
          </ul>
          <figcaption>
            <b>Figure 1.</b> Where the energy of one token goes, with the weights
            in HBM (D1), in on-chip SRAM (D2) or frozen into logic (D3). The blue
            sliver at the left of each bar is all the arithmetic, {D.arithD1} mJ
            in D1 and D2. Segments wide enough carry their value in
            mJ; on screen, hover, focus or tap a segment for the rest.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Where the weights live</h2>
        <p>
          Stream the weights from HBM and a token costs {D.eD1} mJ, {D.d1Weights}{" "}
          of it just to read them. Keep them in SRAM on the dies, right next to
          the lanes, and the same token costs {D.eD2} mJ: about {D.d1OverD2}{" "}
          times less energy per token in the same budget, before SRAM leakage,
          which we haven&apos;t counted.
        </p>
        <p>
          At the SRAM density of a shipped wafer-scale chip, the design needs{" "}
          {D.diesD2} reticle-sized dies. It works because the design is tiled:
          each lane sits in the middle of its own {D.tileMb} MB of SRAM, so a
          weight bit travels {D.tileDist} mm on average instead of across the
          wafer. Serve a few users at once and it gets better still, because
          they share every read of the weights: at batch {D.batch8} the same
          design needs {D.b8D2} mJ per token, and at batch {D.batch32}{" "}
          {D.b32D2} mJ.
        </p>
        <p>
          The weights stay reloadable. A new checkpoint is a load, not a new
          chip.
        </p>
        <p>
          PrismML&apos;s packing helps more than it might seem. PTQ1_0 stores a
          weight in {D.ptqBits} bits, where plain two-bit codes take{" "}
          {D.pq2Bits}, and since the SRAM is nearly all of the silicon, fewer
          bits per weight means fewer dies.
        </p>

        <h2>Freezing the model into logic</h2>
        <p>
          We also tried the opposite: every group of weights hard-wired into a
          lane of its own. Hard-wiring drops the zero inputs and shrinks the
          adder tree from {D.r2Fa} full adders to {D.f0Fa}, so a hard-wired lane
          is about half the size of a reloadable one ({D.fOverR2}). That&apos;s
          nice, but the model has{" "}
          {D.lanesD3} groups. In its plain form that chip needs {D.diesD3} dies
          and leaks {D.d3Leak} W just sitting there, whatever the token rate.
          Smarter structures that share logic across rows weren&apos;t tried, and
          they might change the count. The design that wins today keeps the
          weights in memory, which is also the one that keeps getting better
          after tape-out, every time PrismML ships a new checkpoint.
        </p>

        <h2>What the model file told us</h2>
        <p>
          Building hardware for a model means reading its files closely, and
          Ternary Bonsai rewarded that. No group of {D.groupWeights} weights
          holds more than {D.zerosGroup} zeros, and {D.groups42Round}% of groups
          hold exactly {D.zerosGroup}. That looks like a cap in the quantizer,
          though PrismML&apos;s documents don&apos;t mention one. For a chip it
          is good news: a fixed zero count makes almost every group the same
          amount of work, {D.nonzeroGroup} adds or subtracts out of {D.groupWeights}.
        </p>
        <p>
          The PTQ1_0 unpacker is not free when it sits inside the lane. It
          stretches the clock from {D.r2Ps} to {D.r1Ps} ps and adds{" "}
          {D.r1ExtraComb} µm² of logic. Unpacking once, at the SRAM port, is the
          obvious next step.
        </p>
        <p>
          And the runtime&apos;s dot product does {D.scalePerGroup} scale
          multiplies per group, four by activation-block scales and one by the
          weight scale. The budget sizes its {D.nMult} multipliers for exactly
          that.
        </p>

        <h2>What comes next</h2>
        <p>
          Put it together and you get a {D.params}-billion-parameter model
          answering one user at {D.tokS} tokens per second at the energy of SRAM
          reads, on silicon whose logic is almost free because the model is
          ternary. Nobody has built that chip yet. The next steps are concrete:
        </p>
        <ul>
          <li>
            check the model&apos;s accuracy with integer arithmetic in place of
            the runtime&apos;s floating point;
          </li>
          <li>
            lay out the Hadamard unit at {D.n1024}, the size the model uses;
          </li>
          <li>build a tile of lanes that share their activations;</li>
          <li>set the whole thing against an outside baseline.</li>
        </ul>
        <p>
          Every number here, how it was measured and what was left out is in{" "}
          <Link href={NOTE}>the technical note</Link>, and the RTL, scripts and
          results are in <a href={STUDY}>the study&apos;s repository</a>.
          We&apos;d like to build the next step with the PrismML team.
        </p>
        <p>
          The same method works for any model with a format worth building
          around. If you train models, or run Ternary Bonsai or another model
          in a product where speed or energy per token decides the economics,
          and you want to know what your model looks like as a chip, we would
          like to hear from you.
        </p>
      </div>
    </article>
  );
}
