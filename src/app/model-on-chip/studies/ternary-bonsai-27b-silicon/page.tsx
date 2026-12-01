import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import Image from "next/image";
import Link from "next/link";
import { D } from "./data";
import { DeckEmbed } from "./deck";
import { EnergyBars, KIND, LaneDiagram } from "./figures";
import "../post.css";
import "../note.css";

/* A research account followed by the full technical note. Every number comes from ./data.ts (scripts/export_bonsai_note.py reads the
   committed result files of Aercrist/bonsai27-core-study); docs/studies/bonsai-note-factsheet.md has
   one row per number with its source. The layout picture is a render of the routed R2 run at 920 ps. */

const URL = "https://aercrist.com/model-on-chip/studies/ternary-bonsai-27b-silicon";
const PUBLISHED = "2026-11-29";
const STUDY = "https://github.com/Aercrist/bonsai27-core-study";
const MODEL = "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF";
const INKLING = "/model-on-chip/studies/inkling-2-small-inner-loop-silicon";
const NOTE_ANCHOR = "#technical-note";
// The study as a presentation: public/presentations/ternary-bonsai-27b, served here by a rewrite in next.config.ts.
const PRESENTATION = "/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation";
const DECK_ANCHOR = "#presentation";
const TITLE = "We designed hardware around PrismML’s Ternary Bonsai to see what it changes";
const SUBTITLE = `A research experiment with a ${D.ptqBits}-bit language model on an open 7 nm kit, with the full technical note`;
const DESCRIPTION = `Why we laid out the arithmetic of Ternary Bonsai 2.5 27B as hardware on the open ASAP7 kit, what we asked and what we found, followed by the full technical note: ${D.lanesR1} lanes in ${D.laneAreaMm2} mm² at the design point we chose, ${D.eD1} against ${D.eD2} mJ per token depending on where the weights live, and hard-wired weights at ${D.p29} million per mm².`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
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
  "@type": "TechArticle",
  headline: TITLE,
  alternativeHeadline: SUBTITLE,
  description: DESCRIPTION,
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  mainEntityOfPage: URL,
  image: `${URL}/opengraph-image`,
  author: {
    "@type": "Person",
    name: "Ben Blaine",
    url: "https://aercrist.com/about",
  },
  publisher: {
    "@type": "Organization",
    name: "Aercrist",
    url: "https://aercrist.com",
    logo: {
      "@type": "ImageObject",
      url: "https://aercrist.com/press/logos/aercrist-lockup-black.png",
    },
  },
};

const ENERGY_HEAD = ["D1, HBM", "D2, SRAM", "D3, logic"];

/* Table heads are set in capitals by post.css; a unit keeps its case, so µW does not read as MW. */
function U({ children }: { children: string }) {
  return <span style={{ textTransform: "none" }}>{children}</span>;
}

export default function Page() {
  return (
    <PageFrame tone="paper">
    <article className="note">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <div className="note__col">
        <Link href="/model-on-chip/studies" className="note__home">
          Aercrist · Studies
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

        <nav className="note__jump" aria-label="On this page">
          This page has two parts: a short account of what we found, which ends
          with the study as a presentation, then the full technical note. Jump
          to: <a href={DECK_ANCHOR}>The presentation ↓</a> ·{" "}
          <a href={NOTE_ANCHOR}>The technical note ↓</a> ·{" "}
          <a href={STUDY}>The repository ↗</a>
        </nav>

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
          The <a href={NOTE_ANCHOR}>technical note below</a> has every number,
          how it was measured and what was left out, and the RTL and scripts are
          in <a href={STUDY}>the study&apos;s repository</a>. If you&apos;re
          asking similar questions, we&apos;d enjoy comparing notes.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure id="presentation" className="note__deckfig">
          <DeckEmbed
            href={PRESENTATION}
            poster="/images/notes/ternary-bonsai-presentation.webp"
            title="The Ternary Bonsai study as a presentation"
          />
          <figcaption>
            <b>The study as a presentation.</b> Play it here or on{" "}
            <a href={PRESENTATION}>its own page ↗</a>, and step through it with a
            click or the arrow keys; a right-click goes back. F fills the
            screen, N shows the speaker notes and O shows every slide.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <hr className="note__divider" />
        <h2 id="technical-note" className="note__part">
          Technical note
        </h2>
        <p className="note__partline">
          Every number below is listed with its source in the fact sheet; the
          study is in the repository.
        </p>
        <p>
          The language model of <a href={MODEL}>Ternary Bonsai 2.5 27B</a>,
          PrismML&apos;s open-weight model, has {D.params} billion parameters.
          All but {D.fullPrecM} million of them are{" "}
          <span className="note__nowrap">−1, 0 or +1</span>, with one FP16
          scale per group of {D.groupWeights} weights along the input. A decoded
          token multiplies each of these weights once, but the embedding table,{" "}
          {D.embedW} billion weights, is only looked up.
          So a token needs {D.weightTerms} billion weight-times-activation terms
          and reads {D.bytesToken} GB, and none of the terms needs a multiplier.
        </p>
        <p>
          The model has {D.blocks} blocks with a hidden size of {D.hidden} and a
          feed-forward inner size of {D.ffn}. Every fourth block ({D.fullBlocks}{" "}
          in all) is full attention, with {D.qHeads} query heads, {D.kvHeads}{" "}
          key-value heads and a head dimension of {D.headDim}; the other{" "}
          {D.linBlocks} are Gated DeltaNet linear attention, with {D.linK} key
          heads and {D.linV} value heads of dimension {D.linDim}. That&apos;s why
          the KV cache, which only the {D.fullBlocks} full-attention blocks
          keep, and the DeltaNet state of the other {D.linBlocks} are separate
          lines in the budget.
        </p>
        <p>
          We placed and routed ten versions of the lane on ASAP7: two reloadable
          ones, R2 for two-bit codes and R1 for the PTQ1_0 bytes as stored, and
          eight hard-wired to one group each from the model file (Table 1,
          Figure 2). The integer multipliers, the Hadamard unit at two sizes and
          the per-token budget follow, with the budget in Table 3.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__frame--dark" style={{ maxWidth: "30rem", marginInline: "auto" }}>
            <Image
              src="/images/notes/ternary-lane-r2-routed.webp"
              alt="Routed layout of the reloadable lane R2: rows of standard cells covered by routing on several metal layers, wide horizontal power straps, and pins along all four edges."
              width={1726}
              height={1726}
              sizes="(min-width: 32rem) 30rem, 100vw"
              priority
              unoptimized
              decoding="sync"
            />
          </div>
          <figcaption>
            <b>Figure 2.</b> The reloadable lane R2 after routing at {D.r2Ps} ps,
            with every routing layer drawn. The die is {D.r2DieSide} µm on a
            side. The wide horizontal bands are part of the power grid, and the
            triangles around the edge are the {D.r2Pins} pins: {D.xPortBits}{" "}
            activation bits and {D.wPortBits} weight-code bits come in on every
            clock, which is why the edge is full.
          </figcaption>
        </figure>

        <figure className="note__table">
          <figcaption id="table-1" className="note__tcap">
            <b>Table 1. The ten lanes after routing</b> <small>ASAP7, RVT cells, typical corner, {D.volt} V, {D.temp} °C; one placement seed per run; energy on activations from a run of the model, zero weights included</small>
          </figcaption>
          <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-1">
            <table className="post-table" aria-labelledby="table-1">
            <thead>
              <tr>
                <th scope="col">Lane</th>
                <th scope="col" className="num">
                  Clock, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Nearest failing, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Setup slack, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Cell area, <U>µm²</U>
                </th>
                <th scope="col" className="num">
                  Flip-flops
                </th>
                <th scope="col" className="num">
                  Energy, <U>fJ</U> per weight
                </th>
                <th scope="col" className="num">
                  Leakage, <U>µW</U>
                </th>
                <th scope="col">Weights</th>
              </tr>
            </thead>
            <tbody>
              {D.laneRows.map((r) => (
                <tr key={r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td className="num">{r[1]}</td>
                  <td className="num">{r[2]}</td>
                  <td className="num">{r[3]}</td>
                  <td className="num">{r[4]}</td>
                  <td className="num">{r[5]}</td>
                  <td className="num">{r[6]}</td>
                  <td className="num">{r[7]}</td>
                  <td>{r[8]}</td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </figure>
        <p className="note__tablenote">
          The clock is the smallest period that closed among those tried, on a{" "}
          {D.stepPs} ps grid; the next column is the nearest period tried that
          failed, and nothing between the two was tried. Cell area leaves out
          fill and tap cells. A fixed lane holds the group named in its row.
          Energy is power times the clock period with one group per clock.
        </p>
      </div>

      <div className="note__col">
        <h2>The lane</h2>
        <p>
          PrismML&apos;s CPU kernel for this format quantizes the activations to
          int8 in blocks of {D.subWeights} and forms one integer sum per block
          before any scale is applied. The lane does that part and nothing else
          (Figure 3), so the FP16 scales are applied outside, by the multipliers
          described further down. It registers {D.groupWeights} activations and
          the weights of one group, forms {D.sums} sums of {D.subWeights} terms
          and registers the {D.sumBits}-bit sums.
        </p>
        <p>
          Each term is x, zero or −x. The RTL holds a term with its sign bit
          inverted and keeps the +1 of a negated term as a bit of its own. The
          adders then see only unsigned numbers, the offsets come off as one
          constant, and synthesis can build each sum as one carry-save tree with
          a single carry-propagate adder at the end. There is no reset and no
          enable.
        </p>
        <p>
          R2 takes its weights as two-bit codes, as in PrismML&apos;s PQ2_0
          packing. R1 takes the {D.packedBytes} bytes of a PTQ1_0 group as the
          model file stores them, {D.trits5} weights to a byte in the first{" "}
          {D.qsBytes}, and unpacks them behind the input register. A chip that
          stores weights would want PTQ1_0, at {D.groupBytes} bytes per group
          with the scale, so the budget below uses R1. The fixed lanes take no
          weights at all, since each is generated from one group, and only the
          activations whose weight is not zero become inputs.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__scroll" tabIndex={0}>
            <LaneDiagram />
          </div>
          <figcaption>
            <b>Figure 3.</b> The reloadable lane. R2 sends its weight codes
            straight from the input register to the sums; R1 passes its packed
            bytes through the unpacker first. Widths are those of the RTL.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Place and route</h2>
        <p>
          The flow is the one we used for the{" "}
          <Link href={INKLING}>Inkling 2 Small block</Link>:
          OpenROAD-flow-scripts with the RVT cells at the typical corner, and
          Yosys synthesis with the hierarchy flattened, at a target utilization
          of {D.util}%. Inputs and outputs get {D.ioPct}% of the clock period as
          external delay. The constraint has no clock uncertainty. A run counts
          as closed when setup and hold slack are not negative and the router
          reports no violations.
        </p>
        <p>
          R2 closes at {D.r2Ps} ps with {D.r2Slack} ps of slack and fails at{" "}
          {D.r2FailPs} ps by {D.r2FailBy} ps. Across the ten lanes the gap
          between the period that closed and the nearest one that failed is{" "}
          {D.gapMin} to {D.gapMax} ps (Table 1), because each search stopped
          after four or five runs. R1 closes at {D.r1Ps} ps and fails at {D.r1FailPs}. Its
          worst path starts at the register of the packed bytes, because the
          unpacker behind that register has no pipeline stage of its own. We
          didn&apos;t try a pipelined unpacker, or unpacking at the SRAM port so
          that the lanes take two-bit codes.
        </p>
        <p>
          With each lane at its own closing clock, the unpacker adds{" "}
          {D.r1ExtraComb} µm² of combinational cells, {D.r1Repair} µm² of them
          buffers the tools inserted to repair timing. With R1 at {D.r1RelaxPs}{" "}
          ps and R2 at {D.r2RelaxPs} ps the difference is {D.r1ExtraRelax} µm².
          R1 still has fewer flip-flops than R2, {D.r1Flops} to {D.r2Flops},
          since {D.packedBytes} bytes are fewer bits than {D.groupWeights}{" "}
          two-bit codes. A comment in the RTL explains why its additions are
          written out bit by bit: written with a plain +, they became lookahead
          adders, and the unpacker came out of synthesis larger and slower.
        </p>

        <h2>Hard-wired lanes</h2>
        <p>
          The fixed lanes close between {D.fPsMin} and {D.fPsMax} ps. Seven of
          them have {D.fFlops} flip-flops: {D.nonzeroGroup} activations of{" "}
          {D.xBits} bits plus the {D.sumPortBits} bits of the sums. F2 has{" "}
          {D.f2Flops} and is the largest, at {D.fAreaMax} µm². Its group holds{" "}
          {D.f2Zeros} zeros, so it has {D.f2Inputs} inputs. No group in the
          model file holds more than {D.zerosGroup} zeros, which is{" "}
          {D.groupWeights}/3 rounded down, and {D.groups42Round}% hold exactly{" "}
          {D.zerosGroup}. That looks like a cap applied when the model was
          quantized, though PrismML&apos;s documents don&apos;t say so.
        </p>
        <p>
          Flip-flops are {D.fSeqPct}% of the cell area of F0 and {D.r2SeqPct}%
          of R2. Spread over its {D.nonzeroGroup} inputs, a fixed lane&apos;s{" "}
          {D.fAreaMean} µm² is {D.nzWeightUm2} µm² per non-zero weight. Take the
          registers out and it averages {D.fNoRegArea} µm², which is still only{" "}
          {D.p29NoReg} million weights per mm². The energy also follows the area:{" "}
          {D.fEnergyMean} fJ per weight on average in the fixed lanes and{" "}
          {D.r2Energy} in R2, registers counted in both. Both are zero-delay
          figures with no glitch power, so they are lower bounds for the
          switching energy.
        </p>
        <p>
          A lane measured alone carries costs an array could share, because
          each one here registers its own inputs and the flow buffers its
          ports. The port buffers alone take {D.r2PortPct}% of R2&apos;s energy.
        </p>

        <h2>Power</h2>
        <p>
          To get activations from the model itself, we added a hook to the CPU
          matrix multiply of PrismML&apos;s llama.cpp fork that writes out the
          int8 activations going into every ternary matrix. We ran one prompt of{" "}
          {D.promptTokens} tokens with {D.decodeSteps} decode steps and greedy
          decoding. It asks the model how a ripple-carry adder differs from a
          carry-save adder. Activations from {D.fTensors} of the {D.rotated}{" "}
          ternary matrices drive the lanes, each weight group meeting the
          activation group at the same position of a token.
        </p>
        <p>
          Power is OpenSTA&apos;s <code>report_power</code> on the routed netlist
          with extracted parasitics, with the activity from a {D.vcdClocks}
          -clock gate-level simulation in Icarus without delays, so glitches
          are not counted. R2 draws{" "}
          {D.r2Total} mW, {D.r2Clock} mW of it in the clock tree. Per group
          that&apos;s {D.r2Group} pJ, and per weight {D.r2Energy} fJ, but{" "}
          {D.r2NoPort} fJ without the port buffers. R1 uses {D.r1Energy} fJ per
          weight.
        </p>
        <p>
          The model&apos;s own activations changed little. The reloadable lanes
          draw within {D.rRealPct}% of a run on Gaussian values quantized the
          way the runtime does it, and the fixed lanes draw {D.fRealLow}% to{" "}
          {D.fRealHigh}% less. The two sets have a similar mean magnitude,{" "}
          {D.realMeanAbs} and {D.synMeanAbs}, and also the same share of zeros.
        </p>

        <h2>Multipliers and the Hadamard unit</h2>
        <p>
          The lane&apos;s integer sums still have to be scaled, and attention and
          the DeltaNet state multiply one activation by another. The runtime
          does that in floating point, but we laid out integer stand-ins:{" "}
          {D.bits16} × {D.bits16} and {D.bits16} × {D.bits4} signed
          multipliers, and multiply-accumulate units of the same widths with{" "}
          {D.macAcc16}-bit and {D.macAcc4}-bit sums, each doing one operation per
          clock (Table 2). The multiplier is the <code>*</code> of
          SystemVerilog, so its structure is what synthesis chose. Yosys ran no
          Booth recoding and built the {D.bits16} × {D.bits16} product with{" "}
          {D.multFa} full-adder and {D.multHa} half-adder cells.
        </p>
        <p>
          That multiplier closes at {D.mult_s16x16Ps} ps and fails at{" "}
          {D.multFailPs} ps. A multiply costs {D.mult_s16x16E} fJ on uniform
          random operands, which is {D.multOverLane} times one weight in R2. On the
          operands of the model&apos;s scale multiplies, the lane sums and the
          significands of the activation scales, it costs {D.multScaleE} fJ.
        </p>
        <p>
          The model stores its weights in a rotated basis. Before each of its{" "}
          {D.rotated} ternary matrices the runtime flips signs in the activation
          vector and applies a Walsh-Hadamard transform in blocks of{" "}
          {D.n1024} values. Matrices that read the same input can share a
          transform. That leaves {D.hadBlocks} transforms and {D.hadAddSub}{" "}
          million additions and subtractions per token, {D.hadOpsPct}% of the
          number of weight terms. Our unit is folded: N registers of {D.bits16}{" "}
          + log<sub>2</sub> N bits and N/2 add-subtract pairs do one pass per clock. It
          works on integers and doesn&apos;t scale the result, whereas the
          runtime works in floating point.
        </p>
        <p>
          At N = {D.n64} it closes at {D.h64Ps} ps in {D.h64Area} µm², at{" "}
          {D.h64Op} fJ per add or subtract on Gaussian inputs. At N = {D.n256}{" "}
          every input and output is a pin, {D.h256Pins} in all, more than the
          lane floorplan has room for ({D.h256Slots}), and a larger die then ran
          the router out of memory. With pins on two more metal layers and a smaller
          die it routed, and it closes at {D.h256Ps} ps in {D.h256Area} µm².
        </p>
        <p>
          N = {D.n1024} is the size the model uses. It has {D.h1024Pins} signal
          pins, and the run stopped at its {D.h1024Limit} s time limit in
          placement. It was never routed, so its figures are a straight line in
          log<sub>2</sub> N through the two routed sizes: {D.h1024E} fJ per add or
          subtract, {D.h1024Pair} µm² per add-subtract pair and {D.h1024Ps} ps.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure className="note__table">
          <figcaption id="table-2" className="note__tcap">
            <b>Table 2. Multipliers and Hadamard units after routing</b> <small>same flow, corner and power method as the lanes; registered inputs and outputs; the N = {D.n256} unit has its own floorplan, at {D.h256Util}% utilization with pins on four metal layers</small>
          </figcaption>
          <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-2">
            <table className="post-table" aria-labelledby="table-2">
            <thead>
              <tr>
                <th scope="col">Design</th>
                <th scope="col" className="num">
                  Clock, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Cell area, <U>µm²</U>
                </th>
                <th scope="col" className="num">
                  Cells
                </th>
                <th scope="col" className="num">
                  Energy per operation, <U>fJ</U>
                </th>
                <th scope="col">Operands</th>
              </tr>
            </thead>
            <tbody>
              {D.multRows.map((r) => (
                <tr key={r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td className="num">{r[1]}</td>
                  <td className="num">{r[2]}</td>
                  <td className="num">{r[3]}</td>
                  <td className="num">{r[4]}</td>
                  <td>{r[5]}</td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </figure>
        <p className="note__tablenote">
          An operation of a MAC unit is one multiply and one add into the
          running sum. For the Hadamard units it is one add or subtract; a
          transform takes {D.h64Tr} pJ at N = {D.n64} and {D.h256Tr} pJ at N ={" "}
          {D.n256}.
        </p>
      </div>

      <div className="note__col">
        <h2>The budget</h2>
        <p>
          The budget adds up the measured blocks and a few published constants
          per decoded token, for one request at {D.tokS} tokens per second and{" "}
          {D.ctx} tokens of context, with an FP16 KV cache. Each line is a count
          from the model&apos;s file headers times a measured energy or area, or
          times a published constant. The Hadamard lines rest on the N ={" "}
          {D.n1024} estimate. Anyone can redo it with a calculator, since every
          input is in <code>results/budget.json</code>.
        </p>
        <p>
          D1 keeps the weights, the KV cache, the DeltaNet state and the
          embedding table in HBM, with {D.lanesR1} R1 lanes at {D.clockD1} MHz
          and {D.stacks} HBM3E stacks, the smallest number that sustains{" "}
          {D.hbmNeed} TB/s at {D.hbmStack} TB/s each. D2 has the same
          lanes and holds all of it in SRAM on the dies. It is tiled, so each
          lane sits at the centre of the {D.tileMb} MB that holds its share of
          the weights. D3 hard-wires each of the {D.lanesD3} groups a token
          multiplies into a lane of its own and keeps the rest in SRAM; the
          model file&apos;s other groups, out of {D.groupsAll}, are the embedding
          table. All three need {D.nMult} multipliers for the scales, since the
          runtime&apos;s dot product does {D.scalePerGroup} scale multiplies per
          group: four by activation-block scales and one by the weight-group
          scale.
        </p>
        <p>
          Using the unpipelined R1 makes the reloadable lane count conservative.
          At R2&apos;s {D.r2Ps} ps the same rate needs about {D.lanesR2} lanes,
          not {D.lanesR1}; that is arithmetic on the measured clock, not a
          measurement of a pipelined R1.
        </p>
        <p>
          HBM costs {D.hbmPj} pJ per bit, the figure O&apos;Connor et al.
          (NVIDIA) give for HBM2 in &ldquo;Fine-Grained DRAM&rdquo; (MICRO 2017).
          It&apos;s probably low for HBM3E. SRAM reads cost {D.sramPj} pJ per{" "}
          {D.sramWord} bits, from the {D.sramMb} MB array at 7 nm in Jouppi et
          al., &ldquo;Ten Lessons From Three Generations Shaped Google&apos;s
          TPUv4i&rdquo; (ISCA 2021). SRAM area follows Cerebras WSE-3:{" "}
          {D.wseGb} GB of SRAM on {D.wseArea} mm², cores and fabric included
          (Lie, Hot Chips 2024), so the density is {D.sramShipped} MB per mm². The {D.sramCell}{" "}
          µm² bit cell of Chang et al. (TSMC, ISSCC 2020) gives the lower bound.
          On-chip wires cost {D.wireFj} fJ per bit per mm, from Dally&apos;s
          &ldquo;On the Model of Computation: Point&rdquo; (CACM 2022), which
          puts moving {D.sramWord} bits 1 mm at {D.wirePj64} pJ; Dally et al.,
          &ldquo;Hardware-Enabled Artificial Intelligence&rdquo; (VLSI 2018),
          give {D.wireLo} to {D.wireHi} fJ.
        </p>
        <p>
          There is no outside baseline in this note: no int8 MAC lane through
          the same flow, no published ternary accelerator and no GPU figure.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure className="note__table">
          <figcaption id="table-3" className="note__tcap">
            <b>Table 3. The budget per token for three design points</b> <small>batch 1, decode, {D.tokS} tok/s, {D.ctx} tokens of context, FP16 KV cache; energy in mJ per token, area in mm²</small>
          </figcaption>
          <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-3">
            <table className="post-table" aria-labelledby="table-3">
            <thead>
              <tr>
                <th scope="col">Line</th>
                {ENERGY_HEAD.map((h) => (
                  <th key={h} scope="col" className="num">
                    {h}
                  </th>
                ))}
                <th scope="col">Evidence</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" colSpan={5}>
                  Energy, mJ per token
                </th>
              </tr>
              {D.energyRows.map((r) => (
                <tr key={"e" + r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td className="num">{r[1] || "–"}</td>
                  <td className="num">{r[2] || "–"}</td>
                  <td className="num">{r[3] || "–"}</td>
                  <td>{r[4]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" colSpan={5}>
                  Area on the logic dies, mm²
                </th>
              </tr>
              {D.areaRows.map((r) => (
                <tr key={"a" + r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td className="num">{r[1] || "–"}</td>
                  <td className="num">{r[2] || "–"}</td>
                  <td className="num">{r[3] || "–"}</td>
                  <td>{r[4]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Dies of one exposure field</th>
                <td className="num">{D.diesD1}</td>
                <td className="num">{D.diesD2}</td>
                <td className="num">{D.diesD3}</td>
                <td>arithmetic</td>
              </tr>
              <tr>
                <th scope="row">Dies, SRAM as bit cells only</th>
                <td className="num">{D.diesD1}</td>
                <td className="num">{D.diesD2Low}</td>
                <td className="num">{D.diesD3Low}</td>
                <td>lower bound</td>
              </tr>
              <tr>
                <th scope="row">Dies, fixed lanes as laid out</th>
                <td className="num">–</td>
                <td className="num">–</td>
                <td className="num">{D.diesD3Meas}</td>
                <td>arithmetic</td>
              </tr>
            </tbody>
            </table>
          </div>
        </figure>
        <p className="note__tablenote">
          Each value has the significant figures of its least precise input:
          three for measured values and the HBM figure, two where a line rests
          on the SRAM read energy, the WSE-3 density, the wire energy or the
          leakage, and one for the Hadamard estimate. Totals are rounded from
          the unrounded sum, so a column need not add up exactly to its total.
          &ldquo;Measured × counted&rdquo; is a measured energy or area times a
          count from the file headers; &ldquo;cited × counted&rdquo; uses a
          published constant instead; &ldquo;adjusted&rdquo; marks D3&apos;s
          lane area and leakage with the registers taken out. The embedding row
          read, under a microjoule, is in the totals only. An exposure field is{" "}
          {D.reticleW} mm × {D.reticleH} mm, {D.reticle} mm²; dies are whole
          fields, with no yield or spacing. D1&apos;s weights sit in the HBM
          stacks, and its {D.aD1} mm² is counted logic only (see Weights in
          HBM). Figure 1, in the first part, draws the energy lines of this
          table.
        </p>

      </div>

      <div className="note__col">
        <h2>Weights in HBM</h2>
        <p>
          In D1, every token reads all the weights it multiplies from the
          stacks, so of {D.eD1} mJ per token, {D.d1Weights} mJ is the HBM reading
          the weights, {D.kvD1} mJ the KV cache and the state, and {D.d1Logic}{" "}
          mJ the logic die, in {D.aD1} mm² of counted cells.
        </p>
        <p>
          That {D.aD1} mm² is the logic alone. A real D1 die is set by its{" "}
          {D.stacks} HBM PHYs and the shoreline they need, which are not counted
          and would be far larger than the logic.
        </p>
        <p>
          The HBM figure is probably low. Olgun et al. (ETH Zurich),
          &ldquo;Understanding the Power Consumption of Modern High Bandwidth
          Memory&rdquo; (arXiv:2610.14244), model HBM4 at {D.wiHbmPj} pJ per bit
          at {D.pin48} Gb/s per pin, but put HBM3E above HBM4 at equal pin speed.
          With that figure D1 needs {D.wiHbmE} mJ per token. They also put HBM4
          at {D.pin80} Gb/s, {D.wiHbmPj2} pJ per bit, within {D.pinPct}% of
          HBM3E at {D.pin64} Gb/s. With that one D1 needs {D.wiHbmE2} mJ.
        </p>
        <p>
          Batch 1 is the worst case for D1. Requests decoded together share one
          read of the weights, while the KV cache, the state and the arithmetic
          stay per token. At the same total rate, D1 needs {D.b8D1} mJ per token
          at batch {D.batch8} and {D.b32D1} mJ at batch {D.batch32}.
        </p>

        <h2>Weights in SRAM</h2>
        <p>
          Each of D2&apos;s {D.lanesR1} tiles is {D.tileSide} mm on a side at
          the WSE-3 density, so a weight bit travels {D.tileDist} mm on average.
          Of D2&apos;s {D.eD2} mJ per token, reading the weights takes {D.d2Read}{" "}
          mJ, carrying them to the lanes {D.d2WireW} mJ and broadcasting{" "}
          {D.actValues} million activation values to every lane {D.d2WireA} mJ.
          The arithmetic, the KV cache and the state make up the rest. With
          every lane in one place, the weights would travel {D.wiCenDist} mm on
          average and D2 would need {D.wiCenTot} mJ per token. That&apos;s why
          it is tiled.
        </p>
        <p>
          At the WSE-3 density, which counts that chip&apos;s cores and fabric,
          D2 needs {D.aD2} mm², {D.diesD2} reticle-sized dies and{" "}
          {D.d2OverWse} of the silicon of the WSE-3 itself. Bit cells alone give{" "}
          {D.aD2Low} mm² and {D.diesD2Low} dies. The {D.wiMacro} Mbit per mm²
          macro density TSMC reported for its N2 SRAM at ISSCC 2025 gives about{" "}
          {D.wiMacroA} mm², also {D.wiMacroDies} dies. At batch {D.batch8}, though, D2
          needs {D.b8D2} mJ per token, and at batch {D.batch32} {D.b32D2} mJ.
        </p>
        <p>
          SRAM leakage isn&apos;t in any of this. D2 holds about {D.d2SramGbit}{" "}
          Gbit of SRAM, and its leakage could be comparable with the lane
          leakage of D3, which would narrow or erase D2&apos;s energy lead. We
          found no primary source to count it.
        </p>

        <h2>Weights as logic</h2>
        <p>
          D3&apos;s {D.diesD3} dies are an upper bound for the plainest
          structure: one adder tree per group, nothing shared across rows. Its
          lanes are the measured fixed lanes with their registers taken out,{" "}
          {D.fNoRegArea} µm² on average, because a column of lanes could share
          its input registers. That gives {D.aD3} mm²,{" "}
          {D.d3OverWse} times the silicon of the WSE-3. Sum registers would then add{" "}
          {D.sumRegMm2} mm² ({D.diesSum} dies). The lanes as laid out need{" "}
          {D.diesD3Meas} dies.
        </p>
        <p>
          A lane computes once per token. At {D.tokS} tokens per second it works
          for one clock of {D.busyNs} ns in every {D.tokMs} ms and leaks the rest
          of the time. Scaled by its area without registers, a lane leaks about{" "}
          {D.leakNoReg} nW, so the lanes leak about {D.d3Leak} W whatever the
          token rate, and {D.d3LeakMeas} W as laid out. At {D.tokS} tokens per
          second that&apos;s {D.d3LeakPct}% of D3&apos;s energy, while the lanes
          themselves switch only {D.d3Lanes} mJ per token.
        </p>
        <p>
          We didn&apos;t try the obvious improvements. Rows with shared weight
          patterns could share partial sums, as in multiple-constant
          multiplication. A lane could look up precomputed sums over activation
          patterns, as T-MAC (Wei et al., EuroSys 2025) does on CPUs. Columns
          could also share activation registers, and idle lanes could be power-gated
          or built from high-Vt cells. The leakage itself comes from one
          predictive corner, so it could be off by about ten times either way.
          And with the rate fixed at {D.tokS} tokens per second, the budget
          doesn&apos;t show what a pipelined hard-wired design would give in
          throughput per watt.
        </p>

        <h2>Predictions</h2>
        <p>
          Before any layout we froze {D.predAll} predictions, on{" "}
          {D.predFrozen}. Of the {D.predTested} that these blocks and this
          budget can test, {D.predInside} fell inside their ranges (Table 4).
          Only one verdict, P25, rests on the N = {D.n1024} estimate. The ranges
          were wide, so the count says little on its own.
        </p>
        <p>
          P28, the area of a fixed lane over a reloadable one, came out at{" "}
          {D.fOverR2} against a predicted 0.5. The basis we wrote for it says a
          fixed group drops the zero inputs and the select logic while the adder
          tree stays. The layouts show that, though with a smaller tree. P29,
          the density of weights as logic, missed by about {D.p29Times} times,
          because its basis was a published density for weights stored as
          logic, not our own lane. P30, the area of D2 over D3, matches that miss:{" "}
          {D.p30} against a predicted {D.p30Central}.
        </p>
        <p>
          P25, the Hadamard share of the arithmetic energy, came out at{" "}
          {D.p25}% against a predicted low end of {D.p25Low}%. The transform is{" "}
          {D.hadOpsPct}% of the weight terms by count, and an add or subtract in
          it costs about {D.hadOverLane} times a weight term in R1, so the share
          stays small. P31, the
          dies in D2, is inside at {D.diesD2} with SRAM at the WSE-3 density,
          but with bit cells it would have missed.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure className="note__table">
          <figcaption id="table-4" className="note__tcap">
            <b>Table 4. The predictions these results can test</b> <small>frozen on {D.predFrozen}; central value with the range in brackets; &ldquo;estimated&rdquo; marks the verdict that rests on the Hadamard unit at N = {D.n1024}</small>
          </figcaption>
          <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-4">
            <table className="post-table" aria-labelledby="table-4">
            <thead>
              <tr>
                <th scope="col">Id</th>
                <th scope="col">Quantity</th>
                <th scope="col" className="num">
                  Predicted
                </th>
                <th scope="col" className="num">
                  Obtained
                </th>
                <th scope="col">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {D.predRows.map((r) => (
                <tr key={r[0]}>
                  <th scope="row">{r[0]}</th>
                  <td>{r[1]}</td>
                  <td className="num">{r[2]}</td>
                  <td className="num">{r[3]}</td>
                  <td>{r[4]}</td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </figure>
      </div>

      <div className="note__col">
        <h2>Checks</h2>
        <p>
          Each lane was simulated in Verilator and in Icarus with no mismatch
          from a NumPy reference of the runtime&apos;s integer arithmetic:{" "}
          {D.vR2} vectors for R2, {D.vR1} for R1 and {D.vF} for each fixed lane.
          The reloadable lanes ran on {D.vRealGroups} groups from {D.vTensors}{" "}
          tensors of the model file, and on made-up weights that put every byte
          value in every position of a packed group. The reference itself
          matched PrismML&apos;s compiled C kernel on {D.kWeights} decoded
          weights and {D.kSums} sums. In RTL simulation the {D.bits16} ×{" "}
          {D.bits16} multiplier went through {D.vMult} vectors and the Hadamard
          unit through {D.vHad64}, {D.vHad256} and {D.vHad1024} transforms at
          the three sizes.
        </p>
        <p>
          After routing, each netlist was simulated again at gate level without
          delays, with no mismatch. Counting the power runs, that was {D.glR2}{" "}
          vectors for each reloadable lane, {D.glF} for each fixed lane,{" "}
          {D.glMult} for the {D.bits16} × {D.bits16} multiplier and {D.glHad}{" "}
          transforms for each routed Hadamard unit.
        </p>
        <p>
          The flow&apos;s own formal equivalence check also passed for all{" "}
          {D.eqDesigns} routed designs. It compares the synthesized netlist with
          the final routed netlist, and the netlist before timing repair with the
          one after it, so it shows that place and route kept the logic of
          synthesis. It does not compare the RTL with its specification.
        </p>

        <h2>Limits</h2>
        <h3>Physical design and power method</h3>
        <ul>
          <li>
            ASAP7 is a predictive academic kit. We ran one corner ({D.volt} V,{" "}
            {D.temp} °C) and one placement seed per run, with no clock
            uncertainty, no multi-corner sign-off and no IR-drop analysis, and
            did not measure the spread over seeds.
          </li>
          <li>
            Power comes from zero-delay gate-level simulation, so glitches are
            missing and the switching energies are lower bounds.
          </li>
          <li>
            We did not compare toggle rates between the model&apos;s activations
            and the synthetic ones.
          </li>
          <li>
            D1&apos;s HBM power, {D.d1HbmW} W at {D.tokS} tokens per second,
            includes the PHY on the logic die, and we have no source for the
            split.
          </li>
          <li>
            D1&apos;s counted logic runs at {D.d1Density} W/mm², above an
            unsourced {D.densityFlag} W/mm² threshold that the budget uses to
            flag power density.
          </li>
          <li>Nothing was taped out or measured on silicon.</li>
        </ul>
        <h3>Stand-ins and estimates</h3>
        <ul>
          <li>
            The Hadamard unit at N = {D.n1024} was not laid out. Its energy,
            area and clock are a straight line in log<sub>2</sub> N through the
            N = {D.n64} and N = {D.n256} results. At most {D.estEnergyMax}% of
            any energy total and {D.estAreaD1}% of D1&apos;s area rest on it.
          </li>
          <li>
            The {D.bits16}-bit integer units stand in for the floating-point
            scale multiplies, attention, DeltaNet state update and Hadamard
            transform of the runtime. Floating-point units were not costed, and
            whether integer arithmetic keeps the model&apos;s output was not
            tested.
          </li>
          <li>
            D3&apos;s lane area and leakage are adjusted: the measured lanes
            with their registers removed, and leakage scaled by area. D3&apos;s
            switching energy keeps the registers, because the power report
            charges an input net&apos;s switching to the register that drives
            it.
          </li>
          <li>No power gating was designed for D3&apos;s idle lanes.</li>
          <li>
            The budget mixes sources: ASAP7 logic, a 7 nm SRAM read energy, a
            shipped chip&apos;s SRAM density, an HBM2 energy for HBM3E and a
            wire energy with no node stated.
          </li>
          <li>
            The HBM energies are for pin rates up to {D.pin80} Gb/s, while the{" "}
            {D.hbmStack} TB/s per stack needs more.
          </li>
        </ul>
        <h3>Left out of the budget</h3>
        <ul>
          <li>
            SRAM leakage, for want of a published figure per bit at these
            nodes. That favours D2, which holds about {D.sramRatio} times the
            SRAM of D3.
          </li>
          <li>The shared column registers that D3 assumes.</li>
          <li>
            Links between dies, the wires from the HBM interfaces to the lanes
            in D1, and I/O including the HBM interfaces.
          </li>
          <li>
            Gathering the outputs of the lanes and the reduction of group sums
            across a row.
          </li>
          <li>Control, test logic and the clock tree outside the measured blocks.</li>
          <li>
            The DeltaNet block in fixed point, the convolution state, and the
            multiplies of the full-precision ssm_alpha and ssm_beta matrices.
          </li>
          <li>
            Normalization, softmax, SiLU, RoPE and the other elementwise work.
          </li>
          <li>Leakage of the idle multipliers and Hadamard unit.</li>
          <li>The vision tower, prefill and the draft head.</li>
        </ul>
        <h3>Verification limits</h3>
        <ul>
          <li>
            The activations come from one prompt of {D.promptTokens} tokens on a
            CPU build of the runtime, and {D.fTensors} of {D.rotated} matrices
            drive the lanes.
          </li>
          <li>
            There is no formal proof that the RTL meets its specification; the
            RTL was checked against the reference by simulation only.
          </li>
          <li>
            AI agents wrote the RTL, its references and its checkers from one
            specification in one pipeline, so the comparison with PrismML&apos;s
            kernel is the only check with a different author.
          </li>
        </ul>

        <h2>Reproducing it</h2>
        <p>
          The RTL, the references, the scripts and the result files are in the{" "}
          <a href={STUDY}>study&apos;s repository</a> at commit{" "}
          <code>{D.commit}</code>. Running <code>make reproduce</code>{" "}
          regenerates the budget and the study&apos;s pages from committed files
          without a network, and <code>make test</code> checks the invariants.
          Neither lays anything out again; <code>rtl/lane/layout.py</code>,{" "}
          <code>rtl/mult/layout.py</code> and <code>rtl/fwht/layout.py</code>{" "}
          do, in the <code>openroad/orfs</code> image whose digest the result
          files record, and a first call takes hours. The full activation dump
          across all {D.rotated} tensors, {D.dumpMb} MB, is not kept. The subset
          that drives the lanes is committed as{" "}
          <code>data/activations/adder_prompt.lane.npz</code>, with a summary CSV
          of {D.csvRows} rows, one per tensor. The hook is{" "}
          <code>tools/dump_activations.patch</code>, and{" "}
          <code>results/lane.json</code> holds the command that recreates the
          dump.
          Figure 2 is a render of the routed R2 run at {D.r2Ps} ps, the run
          whose timing report gives the committed {D.r2Slack} ps of slack.
        </p>
      </div>
    </article>
    </PageFrame>
  );
}
