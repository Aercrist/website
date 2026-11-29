import type { Metadata } from "next";
import Link from "next/link";
import { D } from "../ternary-bonsai-lane-asap7/data";
import { EnergyBars, KIND } from "../ternary-bonsai-lane-asap7/figures";
import "../post.css";
import "../note.css";

/* A short companion to the technical note on the Ternary Bonsai lane: why we ran the study, what we
   asked and what we found. Every number comes from the note's ./data.ts
   (scripts/export_bonsai_note.py, Aercrist/bonsai27-core-study); the note says how each was measured. */

const URL = "https://aercrist.com/blog/designing-hardware-for-ternary-bonsai";
const PUBLISHED = "2026-11-29";
const NOTE = "/blog/ternary-bonsai-lane-asap7";
const STUDY = "https://github.com/Aercrist/bonsai27-core-study";
const MODEL = "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF";
const TITLE = "We designed hardware around PrismML’s Ternary Bonsai to see what it changes";
const SUBTITLE = `A research experiment with a ${D.ptqBits}-bit language model, on an open 7 nm kit`;
const DESCRIPTION = `Why we laid out the arithmetic of Ternary Bonsai 2.5 27B as hardware, what we asked, and what we found: ${D.lanesR1} lanes in ${D.laneAreaMm2} mm² at the design point we chose, and ${D.eD1} against ${D.eD2} mJ per token depending on where the weights live.`;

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

        <h2>Why we did it</h2>
        <p>
          PrismML shipped <a href={MODEL}>Ternary Bonsai 2.5 27B</a>, a{" "}
          {D.params}-billion-parameter language model whose weights are{" "}
          <span className="note__nowrap">−1, 0 or +1</span>, packed at{" "}
          {D.ptqBits} bits each. A decoded token reads {D.bytesToken} GB of
          weights, little enough to sit in a laptop&apos;s memory. It&apos;s a
          breakthrough on the software side.
        </p>
        <p>
          We design chips around models, so our first thought was what this does
          to the hardware. Most of what dedicated silicon usually wins comes from
          the multipliers and from moving weights. A ternary model has already
          removed the first, and shrunk the second by a lot. We didn&apos;t know
          whether a purpose-built design still buys much at that point, or where
          the gains would come from, and we wanted to find out for ourselves.
        </p>
        <p>
          So we took the model apart and laid its inner loop out as hardware, on
          ASAP7, an open predictive 7 nm kit. That makes this a design study and
          not a chip. It was enough to answer the questions we cared about,
          because each of them comes down to area, clock and energy, which a
          routed layout and a gate-level power run give directly, while the
          parts we didn&apos;t build are listed in the note.
        </p>

        <h2>What we asked</h2>
        <ul>
          <li>What does the arithmetic cost once the multiplier is gone?</li>
          <li>Where does the energy of a token go?</li>
          <li>Does it pay to freeze the whole model into logic?</li>
          <li>What in the model&apos;s format helps a chip, and what gets in the way?</li>
        </ul>

        <h2>The arithmetic became tiny</h2>
        <p>
          Each of the {D.weightTerms} billion weight terms in a token is an add, a
          subtract or nothing. We wrote that as a lane that takes{" "}
          {D.groupWeights} weights against {D.groupWeights} int8 activations per
          clock, and placed and routed it. The reloadable lane closes at{" "}
          {D.r2Ps} ps in {D.r2Area} µm², and our reference for it matched
          PrismML&apos;s compiled kernel on {D.kSums} sums. It&apos;s a small
          block, {D.r2Cells} cells, since the only arithmetic left is a tree of
          narrow adders.
        </p>
        <p>
          At {D.tokS} tokens per second for a single user, a design point we
          chose, the ternary work of the whole model fits in {D.lanesR1} lanes
          and {D.laneAreaMm2} mm² of logic. Every piece of logic we counted,
          multipliers and all, totals {D.aD1} mm². We had expected the arithmetic
          to be small. We hadn&apos;t expected it to almost vanish from the
          budget, but once the multiplier goes, there is little left for
          the logic to do.
        </p>

        <h2>Where the weights live decides the rest</h2>
        <p>
          With the arithmetic that small, a token&apos;s energy goes almost
          entirely to memory (Figure 1). Streaming the weights from HBM, a token
          costs {D.eD1} mJ, {D.d1Weights} of it in reading weights. With the
          weights in SRAM on the dies, next to the lanes, it costs {D.eD2} mJ,
          about {D.d1OverD2} times less, leaving out SRAM leakage, which we
          didn&apos;t count. That needs {D.diesD2} reticle-sized dies, and only
          works tiled, with each lane sitting in the middle of its own{" "}
          {D.tileMb} MB of SRAM.
        </p>
        <p>
          Serving several users at once changes the picture, because they share
          each read of the weights. At batch {D.batch8} the HBM design drops to{" "}
          {D.b8D1} mJ per token and at batch {D.batch32} to {D.b32D1}; the SRAM
          design drops to {D.b8D2} and {D.b32D2}. So batching narrows the gap,
          though it never closes it, since the KV cache and the state are still
          read once per token.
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
            <b>Figure 1.</b> Where the energy of one token goes, at batch 1, with
            the weights in HBM (D1), in on-chip SRAM (D2) or frozen into logic
            (D3). The blue sliver at the left of each bar is the arithmetic,{" "}
            {D.arithD1} mJ in D1 and D2. Segments wide enough carry their value in
            mJ; on screen, hover, focus or tap a segment for the rest.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Freezing the model surprised us</h2>
        <p>
          We expected hard-wiring to be the strong option. A lane wired to one
          group of weights drops the zero inputs and their registers, and its
          adder tree shrinks from {D.r2Fa} full adders to {D.f0Fa}. It came out
          at {D.fOverR2} of a reloadable lane, close to the 0.5 we had
          predicted.
        </p>
        <p>
          The density was the surprise. Stored as logic, the weights packed at{" "}
          {D.p29} million per mm², about {D.p29Times} times less densely than our
          prediction, because every group keeps its own adder tree and registers.
          With {D.lanesD3} groups, freezing the model in this plain form needs{" "}
          {D.diesD3} dies, and the idle lanes leak {D.d3Leak} W whatever the token
          rate. Structures that share logic across rows would do better, and we
          haven&apos;t tried them. Still, the result points somewhere useful: for
          this model, keeping the weights in memory is the more natural design,
          and it keeps the chip able to load the next checkpoint.
        </p>

        <h2>What the format told us</h2>
        <p>
          No group of {D.groupWeights} weights in the file holds more than{" "}
          {D.zerosGroup} zeros, and {D.groups42Round}% hold exactly{" "}
          {D.zerosGroup}. That looks like a cap in the quantizer, though
          PrismML&apos;s documents don&apos;t mention one. Unpacking the PTQ1_0
          bytes inside the lane stretched its clock from {D.r2Ps} to {D.r1Ps} ps
          and added {D.r1ExtraComb} µm². The runtime&apos;s dot product does{" "}
          {D.scalePerGroup} scale multiplies per group, four by activation-block
          scales and one by the weight scale, so we costed {D.nMult} multipliers
          for them.
        </p>
        <p>
          None of these is a flaw. They are the places where a format decision
          made for software turns into a hardware cost or a hardware gift, and
          they were easy to miss until we tried to build the thing.
        </p>

        <h2>Where it could matter</h2>
        <p>
          The clearest case is single-user, low-latency serving, where batch 1
          is the case that counts and every token pays for its own weight reads.
          There the gap between {D.eD1} and {D.eD2} mJ per token is the whole
          story. The same holds wherever energy per token is the constraint, at
          the edge or in a power-capped rack.
        </p>
        <p>
          Some applications want one fixed model at very high speed or very low
          power. For those, a design with {D.laneAreaMm2} mm² of arithmetic and
          its weights in local SRAM is a reasonable starting point. Because the
          weights stay in memory, the chip also keeps up with new checkpoints
          instead of being tied to one, which matters while models keep
          improving.
        </p>
        <p>
          There are lessons for people who design model formats too. Bits per
          weight turn directly into silicon area, so {D.ptqBits} bits against{" "}
          {D.pq2Bits} for plain two-bit codes is a real saving once SRAM is most
          of the chip. A fixed zero count makes almost every group the same
          work, {D.nonzeroGroup} adds or subtracts out of {D.groupWeights}, which
          suits hardware well. And where the unpacking happens matters: in the
          lane it costs clock and area, while at the SRAM port it would be paid
          once.
        </p>

        <h2>What we still don&apos;t know</h2>
        <ul>
          <li>
            whether integer arithmetic keeps the model&apos;s output, since the
            runtime works in floating point;
          </li>
          <li>
            what the Hadamard unit costs at {D.n1024}, the size the model uses;
          </li>
          <li>how much a tile of lanes sharing its activations saves;</li>
          <li>how all of this compares with an outside baseline;</li>
          <li>how large the SRAM leakage is, which could narrow the SRAM design&apos;s lead.</li>
        </ul>
        <p>
          The <Link href={NOTE}>technical note</Link> has every number, how it
          was measured and what was left out, and the RTL and scripts are in{" "}
          <a href={STUDY}>the study&apos;s repository</a>. If you&apos;re asking
          similar questions, we&apos;d enjoy comparing notes.
        </p>
      </div>
    </article>
  );
}
