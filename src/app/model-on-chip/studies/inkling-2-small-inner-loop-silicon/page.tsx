import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import Image from "next/image";
import Link from "next/link";
import { D } from "./data";
import { LaneDiagram, PlacementMap, STAGES, STAGE_COLOR } from "./figures";
import "../post.css";
import "../note.css";

/* A technical note. Every number comes from ./data.ts (scripts/export_inkling_note.py reads the
   result files of Aercrist/inkling2-core-study); docs/studies/inkling-note-factsheet.md has one
   row per number with its source. The flip-flop map comes from ./placement.ts
   (scripts/layout_figure.py reads the routed DEF). */

const URL = "https://aercrist.com/model-on-chip/studies/inkling-2-small-inner-loop-silicon";
const PUBLISHED = "2026-11-26";
const STUDY = "https://github.com/Aercrist/inkling2-core-study";
const MODEL = "https://huggingface.co/thinkingmachines/Inkling-2-Small";
const TITLE = "We laid out the inner loop of Thinking Machines’ Inkling 2 Small";
const SUBTITLE = "Float versus exact accumulation in an NVFP4 dot-product block on ASAP7";
const DESCRIPTION = `The inner loop of Inkling 2 Small's expert layers as a hardware block on the open ASAP7 kit, built two ways: with a floating-point accumulator (${D.rbPs} ps, ${D.rbArea} µm²) and with an exact fixed-point one (${D.fbPs} ps, ${D.fbArea} µm²). What was laid out and simulated, and what was not.`;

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

/* Units inside the uppercase table heads keep their case: "ps", not "PS". */
function U({ children }: { children: string }) {
  return <span style={{ textTransform: "none" }}>{children}</span>;
}

const CHECK = [
  {
    machine: "NVIDIA H200, one GPU",
    by: "NVIDIA, NIM benchmark",
    pub: D.pubH200,
    mod: D.modH200,
    err: D.errH200,
    bound: false,
  },
  {
    machine: "Cerebras WSE-3",
    by: "Artificial Analysis",
    pub: D.pubCerebras,
    mod: D.modCerebras,
    err: D.errCerebras,
    bound: true,
  },
  {
    machine: "Groq LPU",
    by: "Artificial Analysis",
    pub: D.pubGroq,
    mod: D.modGroq,
    err: D.errGroq,
    bound: true,
  },
  {
    machine: "Taalas HC1",
    by: "the vendor",
    pub: D.pubHc1,
    mod: D.modHc1,
    err: D.errHc1,
    bound: false,
  },
];

const VECTORS = [
  {
    group: "Real weight rows, layer 0 expert 0",
    rows: D.vecReal0,
    what: "both projections, against embedding-derived token rows",
  },
  {
    group: "Real weight rows, six other experts",
    rows: D.vecRealOther,
    what: `layers ${D.sampleLayers}; Gaussian, heavy-tailed, sparse and embedding-derived token rows`,
  },
  {
    group: "Random codes and scale bytes",
    rows: D.vecRandom,
    what: "rows of 1 to 288 blocks; NaN scales in some",
  },
  {
    group: "Directed cases",
    rows: D.vecDirected,
    what: "NaN, zero, subnormal and maximum scales; cancellation; saturation; rounding orders",
  },
  {
    group: "Rounding stress",
    rows: D.vecStress,
    what: "terms built to give ties, long cancellations and sticky-only alignments",
  },
  {
    group: "Eight-row variant",
    rows: D.vecX8,
    what: "eight weight streams sharing one activation stream",
  },
  {
    group: "Fixed-weight modules",
    rows: D.vecFixed,
    what: "24 modules, each on real, synthetic, random and edge token rows",
  },
];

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
          Technical note · <time dateTime={PUBLISHED}>26 November 2026</time> ·
          Ben Blaine
        </p>
        <h1>{TITLE}</h1>
        <p className="note__sub">{SUBTITLE}</p>
        <p className="note__made">
          The RTL, the checks and this text were produced with AI coding agents,
          directed by the author. Every number is listed with its source in a
          fact sheet in the study&apos;s repository, which is linked at the end.
        </p>

        <p>
          <a href={MODEL}>Inkling 2 Small</a>, the open-weight model from
          Thinking Machines, stores {D.nvfp4ParamPct}% of its parameters as
          NVFP4: {D.codeBits}-bit floating-point codes in blocks of{" "}
          {D.blockValues}, with one {D.scaleBits}-bit scale per block. In{" "}
          {D.nvLayers} of its {D.layers} layers the activations going into the
          expert projections are quantized to the same format. So the inner loop
          of the model is a dot product between two block-scaled {D.codeBits}
          -bit vectors. We wrote that loop as a hardware block in two versions
          and checked both bit for bit against software references. We then
          placed and routed them on ASAP7, the open predictive 7 nm kit, to see
          what one block costs in area, clock period and energy.
        </p>
        <p>
          Both versions take one {D.blockValues}-value block of weights and one
          of activations on every clock and form the dot product of the block
          exactly, and differ in how they add the blocks up. The first rounds to
          binary32 after every block, as a C loop over floats does, so it has a
          floating-point adder in a loop, and that adder sets its clock. It
          meets {D.rbPs} ps at the typical corner ({D.volt} V, {D.temp} °C) in{" "}
          {D.rbArea} µm² of standard cells, at {D.rbEnergy} pJ per block. The
          second keeps the row sum exactly in a {D.fxAccBits}-bit fixed-point
          register and rounds once, at the end of the row. It meets {D.fbPs} ps
          in {D.fbArea} µm² at {D.fbEnergy} pJ per block. On the one real expert
          we downloaded, with token rows built from the embeddings of the model,
          the two give the same bits on every output.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__pair">
            <div className="note__frame note__frame--dark">
              <Image
                src="/images/notes/nvfp4-lane-routed.webp"
                alt="Routed layout of the block: standard-cell rows covered by routing on several metal layers, a power grid of horizontal and vertical straps, and pins along the edges."
                width={1838}
                height={1838}
                sizes="(min-width: 64rem) 30rem, 100vw"
                priority
                unoptimized
                decoding="sync"
              />
            </div>
            <div className="note__frame">
              <PlacementMap />
            </div>
          </div>
          <ul className="note__legend" aria-label="Pipeline stages">
            {STAGES.map((s, i) => (
              <li key={s.id}>
                <span
                  className="note__swatch"
                  style={{ background: STAGE_COLOR[i] }}
                  aria-hidden
                />
                <b>{s.id}</b> {s.work}, {s.flops}
              </li>
            ))}
          </ul>
          <figcaption>
            <b>Figure 1.</b> Left: the first version, with the floating-point
            accumulator, routed at {D.clockPs} ps. The die is {D.dieSide} µm on
            a side and every routing layer is drawn. The horizontal bands are
            the M6 power straps, the thin vertical lines are the M5 straps, and
            the triangles on the edge are pins. Right: the same die showing only
            its {D.flops} flip-flops, coloured by pipeline stage (hover for the
            register name). The placer put most of the {D.s0Flops} input
            registers along the left edge beside the input pins, stages S1 to S3
            across the lower half from left to right, and the accumulator S4 at
            the right edge by the output pins. A and B are the two ends of the
            critical path.
          </figcaption>
        </figure>

        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 1. The two versions after routing
              <small>
                ASAP7, RVT cells, typical corner, {D.volt} V, {D.temp} °C; one
                placement seed per run; power simulated on a real weight row
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col" className="num">
                  Float, {D.clockPs} <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Float, smallest clock
                </th>
                <th scope="col" className="num">
                  Exact sum, {D.f18Ps} <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Exact sum, smallest clock
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Clock constraint, ps</th>
                <td className="num">{D.clockPs}</td>
                <td className="num">{D.rbPs}</td>
                <td className="num">{D.f18Ps}</td>
                <td className="num">{D.fbPs}</td>
              </tr>
              <tr>
                <th scope="row">Setup slack, ps</th>
                <td className="num">{D.setupSlack}</td>
                <td className="num">{D.rbSlack}</td>
                <td className="num">{D.f18Slack}</td>
                <td className="num">{D.fbSlack}</td>
              </tr>
              <tr>
                <th scope="row">Cell area, µm²</th>
                <td className="num">{D.cellArea}</td>
                <td className="num">{D.rbArea}</td>
                <td className="num">{D.f18Area}</td>
                <td className="num">{D.fbArea}</td>
              </tr>
              <tr>
                <th scope="row">Cells</th>
                <td className="num">{D.cells}</td>
                <td className="num">{D.rbCells}</td>
                <td className="num">{D.f18Cells}</td>
                <td className="num">{D.fbCells}</td>
              </tr>
              <tr>
                <th scope="row">Flip-flops</th>
                <td className="num">{D.flops}</td>
                <td className="num">{D.rbFlops}</td>
                <td className="num">{D.f18Flops}</td>
                <td className="num">{D.fbFlops}</td>
              </tr>
              <tr>
                <th scope="row">Dynamic power, mW</th>
                <td className="num">{D.powerDyn}</td>
                <td className="num">{D.rbPower}</td>
                <td className="num">{D.f18Power}</td>
                <td className="num">{D.fbPower}</td>
              </tr>
              <tr>
                <th scope="row">Energy per block, pJ</th>
                <td className="num">{D.energyBlock}</td>
                <td className="num">{D.rbEnergy}</td>
                <td className="num">{D.f18Energy}</td>
                <td className="num">{D.fbEnergy}</td>
              </tr>
              <tr>
                <th scope="row">Worst setup path</th>
                <td className="num">accumulator loop</td>
                <td className="num">accumulator loop</td>
                <td className="num">S0 to S1</td>
                <td className="num">S0 to S1</td>
              </tr>
              <tr>
                <th scope="row">Cells on that path</th>
                <td className="num">{D.r18Depth}</td>
                <td className="num">{D.rbDepth}</td>
                <td className="num">{D.f18Depth}</td>
                <td className="num">{D.fbDepth}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="note__tablenote">
          Cell area leaves out fill and tap cells. Energy is total power times
          the clock period with a block on every clock; the activity is
          zero-delay, so glitches are not in it. The constraint has no clock
          uncertainty.
        </p>
      </div>

      <div className="note__col">
        <h2>The arithmetic</h2>
        <p>
          An NVFP4 value is a {D.codeBits}-bit code: a sign and one of eight
          magnitudes, {D.magnitudes}. Sixteen values share a block scale, an{" "}
          {D.scaleBits}-bit float in the E4M3 format (four exponent bits, three
          mantissa bits, no infinity). A weight row of the first expert
          projection is {D.rowBlocks} such blocks, one for every {D.blockValues}{" "}
          of the {D.hidden} hidden values. The activations arrive in the same
          form.
        </p>
        <p>
          Doubling a value makes it an integer between −{D.qMax} and {D.qMax},
          so the {D.blockValues} products of a block sum to an exact integer D
          of magnitude at most {D.dMax}, which needs {D.dBits} bits with its
          sign. Multiplying |D| by the two scale significands, {D.mantBits} bits
          each with the leading one, gives a block term of at most {D.pBits}{" "}
          bits. Its exponent is the sum of the two scale exponents, less a
          constant. The term is still exact and fits the {D.sigBits}-bit
          significand of a binary32 number, so the only rounding in the whole
          dot product happens when a term is added to the running sum.
        </p>
        <p>
          The block does that addition as IEEE 754 defines it, round to nearest
          with ties to even, once per block and in block order. In C, with{" "}
          <code>dot[b]</code> the exact dot product of block b and{" "}
          <code>sw[b]</code>, <code>sx[b]</code> the two scales, it is the loop{" "}
          <code>acc += dot[b] * sw[b] * sx[b]</code> on floats, with nothing
          fused or reordered.
        </p>
        <p>
          We defined it this way first. The files of the model fix the formats,
          but we had to pick the order and precision of the accumulation
          ourselves. The second version makes the other obvious choice and keeps
          the sum exact. Block terms are multiples of 2<sup>{D.termExpLow}</sup>{" "}
          and smaller than 2<sup>{D.termBoundExp}</sup>, so a {D.fxAccBits}-bit
          two&apos;s-complement register holds every partial sum of a row of up
          to {D.fxMaxBlocks} blocks. The result is rounded to binary32 once, at
          the end of the row.
        </p>
        <p>
          The two definitions are different functions. They agree whenever no
          intermediate addition of the first one rounds, and on the real expert
          we have, that is always: in the two reference models, all {D.defsReal}{" "}
          outputs of its two projections are bit-identical. With random codes
          and scale bytes in the range the real weights use, they agree on{" "}
          {D.defsRangePct}% of outputs, and with fully random scales on{" "}
          {D.defsRandomPct}%.
        </p>

        <h2>The pipeline</h2>
        <p>
          The float version has five register stages and accepts a block on
          every clock, with no back-pressure (Figure 2). S0 registers the two{" "}
          {D.codeWord}-bit code words and the two scale bytes. S1 forms the{" "}
          {D.blockValues} products, sums them in a signed adder tree and
          multiplies the two scale significands. S2 multiplies the magnitude of
          the sum by that product. S3 counts leading zeros and shifts, so that
          S4 receives a normalised operand. S4 is the accumulator: compare and
          swap, alignment shift with a sticky bit, a {D.addBits}-bit add or
          subtract, a second normalisation and the rounding. A row of{" "}
          {D.rowBlocks} blocks takes {D.rowBlocks} clocks, and its result
          appears {D.latency} clocks after its last block.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__scroll" tabIndex={0}>
            <LaneDiagram />
          </div>
          <figcaption>
            <b>Figure 2.</b> The five stages of the float version, each with the
            registers it ends in. The widths are those of the generated RTL. The
            flip-flop counts were read from the routed netlist by register name
            and add up to {D.flops}.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <p>
          Each sum must be rounded before the next term is added, so S4 is a
          recurrence and has to finish within one clock, while the four stages
          in front of it are feed-forward.
        </p>
        <p>
          The exact-sum version keeps S0 to S2 unchanged. Its S3 applies the
          sign and shifts the term left by 0 to {D.fxShiftMax} places into a{" "}
          {D.fxTermBits}-bit word, and its S4 is a single {D.fxAccBits}-bit
          adder, which is the only loop. Two more stages after the loop take the
          magnitude of the sum, count its leading zeros, normalise and round, so
          the result appears {D.fxLatency} clocks after the last block where the
          float version needs {D.latency}. Their registers load once per row.
        </p>

        <h2>Place and route</h2>
        <p>
          The flow is OpenROAD-flow-scripts on ASAP7 with the RVT cells at the
          typical corner: Yosys and ABC synthesis with the hierarchy flattened,
          placement at a target utilization of {D.utilTarget}%, clock-tree
          synthesis, global and detailed routing, parasitic extraction, and a
          final timing run in OpenSTA with propagated clocks. Inputs and outputs
          get {D.ioPct}% of the clock period as external delay. The default
          corner of the flow for this kit is the fast one, which we changed to
          typical.
        </p>
        <p>
          We searched the clock constraint of each version down to 10 ps,{" "}
          {D.relSearchRuns} runs for the first and {D.fxSearchRuns} for the
          second (Table 1). The float version meets {D.rbPs} ps and misses{" "}
          {D.relFailPs} ps by {D.relFailBy} ps. At {D.rbPs} and {D.clockPs} ps
          its worst path is the accumulator loop, {D.rbDepth} and {D.r18Depth}{" "}
          cells deep. It runs from the flag that marks the first block of a row,
          through the compare, the alignment shift, the adder, the normalisation
          and the rounding, into the overflow flag. The overflow logic at the
          end of that path can never fire, because block terms are far too small
          to overflow binary32 in any row the ports can deliver. It is on the
          path only because we built the IEEE overflow case, and we have not yet
          taken it out and rerun the search.
        </p>
        <p>
          The exact-sum version meets {D.fbPs} ps and misses {D.fxFailPs} ps by{" "}
          {D.fxFailBy} ps, but its loop is not what limits it. At {D.fbPs} ps
          the {D.fxAccBits}-bit adder still has {D.fxLoopSlack} ps of slack, and
          the worst path is in S1, from an input register through the products
          and the adder tree, {D.fbDepth} cells deep. S1 is the same logic in
          both versions, and we left it alone so that only the accumulator
          differs. What the loop can do on its own would show only with S1 split
          into two stages, which we did not build.
        </p>
        <p>
          Each point of the search is one run with one seed, and the slack is
          not monotonic in the constraint: the float version has{" "}
          {D.relSlack1730} ps at {D.relPs1730} ps and {D.setupSlack} ps at{" "}
          {D.clockPs} ps. We did not measure the spread over seeds, so we would
          not lean on the last 10 ps of either figure (Table 2).
        </p>
        <p>
          Between these two implementations, taking the floating-point adder out
          of the loop shortens the clock period by {D.fxPeriodCutPct}%, which is{" "}
          {D.fxRatePct}% more blocks per second. Neither is tuned: the float
          adder is the plainest one that works, and the exact-sum version is
          held back by a stage it shares. It does not make the block smaller,
          mostly because the wider accumulator and the two extra stages take the
          exact-sum version to {D.fbFlops} flip-flops, against {D.flops}. At the
          same {D.clockPs} ps constraint it is {D.fxArea18Pct}% larger and uses
          nearly the same energy per block, {D.f18Energy} pJ against{" "}
          {D.energyBlock} pJ. With each version at its own smallest clock it has{" "}
          {D.fxAreaBestPct}% more cell area, which still comes to{" "}
          {D.fxAreaTimePct}% less cell area for the same number of blocks per
          second.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 2. Every run of the two clock searches
              <small>
                one placement seed each; a run closes when setup and hold slack
                are not negative
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Version</th>
                <th scope="col" className="num">
                  Constraint, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Setup slack, <U>ps</U>
                </th>
                <th scope="col" className="num">
                  Cell area, <U>µm²</U>
                </th>
              </tr>
            </thead>
            <tbody>
              {D.searchRows.map((r) => (
                <tr key={r[0] + r[1]}>
                  <th scope="row">{r[0]}</th>
                  <td className="num">{r[1]}</td>
                  <td className="num">{r[2]}</td>
                  <td className="num">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          Of the cell area of the float version at {D.clockPs} ps,{" "}
          {D.areaCombPct}% is multi-input combinational cells, {D.areaInvPct}%
          inverters, {D.areaFlopsPct}% flip-flops, {D.areaRepairPct}% the{" "}
          {D.repairBuffers} buffers the tools inserted to repair timing, and{" "}
          {D.areaClockPct}% the clock tree.
        </p>

        <h2>Power</h2>
        <p>
          Power is OpenSTA&apos;s <code>report_power</code> on the routed
          netlist with the extracted parasitics. The activity comes from a VCD
          of a gate-level simulation of real work: one weight row of the model
          against {D.powerTokens} token rows, with a block on every clock.
        </p>
        <p>
          For the float version at {D.clockPs} ps the dynamic power is{" "}
          {D.powerDyn} mW: {D.powerComb} mW in combinational cells, {D.powerSeq}{" "}
          mW in flip-flops and {D.powerClock} mW in the clock tree. Leakage is{" "}
          {D.powerLeak} µW at this corner. Per block that comes to{" "}
          {D.energyBlock} pJ, or {D.energyMacFj} fJ per multiply-accumulate.
          Four other rows of the same projection gave {D.energyRowsLow} to{" "}
          {D.energyRowsHigh} pJ, and a row of the second projection {D.energyW2}{" "}
          pJ. The exact-sum version at {D.fbPs} ps draws {D.fbPower} mW, which
          is {D.fbEnergy} pJ per block.
        </p>
        <p>
          These figures are a floor, because the simulation is zero-delay: every
          net toggles at most once per clock and glitches are not counted,
          although real adder trees and multipliers glitch. We tried to get them
          from an SDF-annotated simulation, but Icarus rejected the conditional
          timing arcs in the SDF file and did not match the flip-flop instances,
          so that run never had valid timing and we dropped it. The energy also
          leaves out the memory that has to supply {D.tableBits} bits of weights
          on every clock.
        </p>
        <p>
          Neither version has clock gating. With its valid input low and the
          data pins held at zero, the float version still draws {D.idlePower}{" "}
          mW, {D.idlePct}% of its active power, almost all of it in the
          flip-flops ({D.idleSeq} mW) and the clock tree ({D.idleClock} mW).
        </p>

        <h2>Checks</h2>
        <p>
          A script generates the RTL of both versions and derives every width
          from the block size. Table 3 lists the rows the float version and its
          fixed-weight variants were simulated on in Verilator. The reference is
          a NumPy model, and an integer model of the adder agreed with it on
          every row both were run on.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 3. What the RTL was simulated on
              <small>
                a row is one dot product streamed in and one binary32 result
                compared
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Group</th>
                <th scope="col" className="num">
                  Rows
                </th>
                <th scope="col">Contents</th>
              </tr>
            </thead>
            <tbody>
              {VECTORS.map((v) => (
                <tr key={v.group}>
                  <th scope="row">{v.group}</th>
                  <td className="num">{v.rows}</td>
                  <td>{v.what}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                <td className="num">{D.vectors}</td>
                <td>no mismatch</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          In a sample of {D.covRealAdds} additions from the real rows, the
          integer model counted none that was inexact. So the real rows do not
          exercise the rounding logic at all. The random, stress and directed
          rows do: a sample of the stress and directed rows holds {D.covInexact}{" "}
          inexact additions, {D.covTies} ties and {D.covExpCarry} roundings that
          carry into the exponent. There is no formal proof and no run of a
          standard floating-point suite such as TestFloat.
        </p>
        <p>
          The exact-sum version went through the real, random, directed and
          stress groups, with rows of up to {D.fxMaxBlocks} blocks and more
          cases for its final rounding, against a reference that sums with
          Python integers: {D.fxVectors} rows, no mismatch. Two deliberately
          broken copies of its RTL were run on {D.mutRows} of those rows.
          Rounding half up in place of ties to even gave {D.mutRound} wrong
          results, and an alignment shift that is off by one gave {D.mutShift}.
        </p>
        <p>
          One weakness is built into all of the above. The RTL, its references
          and its checkers were all produced by AI agents working from one
          specification, so their agreement is weaker evidence than a second
          team would give. The checks that do not share an author are the
          comparison with PyTorch below, the comparison of our quantizer with
          the one in TokenSpeed, and the two faults we injected.
        </p>
        <p>
          A second simulator, Icarus Verilog, repeated {D.icarusRel} rows of the
          float version, {D.icarusFixed} of a fixed-weight module and{" "}
          {D.fxIcarus} of the exact-sum version. After place and route, every
          routed netlist was simulated again at gate level on its power rows and
          gave the same bits as its reference.
        </p>
        <p>
          The float reference was compared with{" "}
          <code>torch.nn.functional.linear</code> on the CPU, for one whole
          expert projection of the model: {D.hidden} by {D.hidden} weights
          against {D.torchTokens} token rows. All {D.torchOutputs} outputs were
          bit-identical.
        </p>
        <p>
          With the scales of this expert, every term is a multiple of a small
          power of two and the partial sums stayed below 2
          <sup>{D.exactBound}</sup> of that unit. So no addition rounded, and
          the order of the additions could not matter. With random codes and
          scales the additions do round, and then only {D.torchRandomPct}% of
          the outputs match bit for bit, because PyTorch adds {D.hidden}{" "}
          products in whatever order its BLAS kernel picks, while the block adds{" "}
          {D.rowBlocks} exact terms in block order.
        </p>
        <p>
          None of the token rows are activations of the running model, which
          would need all {D.fileGb} GB of it loaded. The most realistic ones are
          real token-embedding rows, normalised and scaled by the real
          normalisation weights of layer 0 and then quantized by our own
          quantizer, with the outputs of the first projection on them as inputs
          to the second. The rest are synthetic. On every row we compared, it
          gave the same codes and scales as the one in TokenSpeed, an open
          serving engine for this model.
        </p>

        <h2>Fixed weights</h2>
        <p>
          The generator has a second mode in which the weights of one row are
          constants. We placed and routed it for {D.fixedRows} real rows of the
          model, at the same clock and the same one block per clock. At that
          rate each of the {D.blockValues} lanes takes its weight from{" "}
          {D.rowBlocks} table entries in turn. The constants then become a table
          of {D.rowBlocks} entries of {D.tableBits} bits, addressed by a block
          counter, and the multipliers behind the table cannot fold. Synthesis
          builds exactly that: a table in logic with registered outputs, in
          front of the same datapath. So the result is larger than the
          reloadable block: {D.fixedArea} µm² ({D.fixedAreaLow} to{" "}
          {D.fixedAreaHigh} across the rows) against {D.cellArea} µm², and{" "}
          {D.fixedEnergy} pJ per block against {D.relEnergySame} pJ on the same
          rows.
        </p>
        <p>
          The comparison does put a price on the table: between a row with one
          repeated block and a real row, the fixed block grows by {D.perWeight}{" "}
          µm² of cells per added weight. That slope comes from two points, and
          it counts the table, its output registers and the multipliers that
          fold in the one-block case. At {D.bitsPerWeight} stored bits per
          weight it is {D.romBitUm2} µm² per bit. The SRAM allowance used in the
          section on the earlier post is {D.sramBitUm2} µm² per bit. The two are
          not like for like, since one is cell area on a predictive kit for a{" "}
          {D.rowBlocks}-entry table and the other a system-level allowance with
          error correction and routing.
        </p>
        <p>
          Constants fold only when a lane always sees the same weight. We built
          that case too, as a {D.rowBlocks}
          -block row whose {D.blockValues} weights repeat in every block. There
          the fixed block is {D.oneArea} µm², {D.oneAreaSavePct}% smaller than
          the reloadable block, and it uses {D.oneEnergySavePct}% less energy
          for the same work. The multipliers turn into wiring, zero weights drop
          out of the adder tree and the weight registers go away ({D.oneFlops}{" "}
          flip-flops against {D.flops}). What remains, above all the
          accumulator, does not shrink with constants, and that bounds the gain.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 4. Fixed weights against reloadable
              <small>
                each design placed and routed at {D.clockPs} ps, one block per
                clock
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Design</th>
                <th scope="col" className="num">
                  Weights a lane meets
                </th>
                <th scope="col" className="num">
                  Cell area, <U>µm²</U>
                </th>
                <th scope="col" className="num">
                  Flip-flops
                </th>
                <th scope="col" className="num">
                  Energy per block, <U>pJ</U>
                </th>
                <th scope="col" className="num">
                  Reloadable, same work, <U>pJ</U>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Reloadable</th>
                <td className="num">any</td>
                <td className="num">{D.cellArea}</td>
                <td className="num">{D.flops}</td>
                <td className="num">{D.relEnergySame}</td>
                <td className="num">{D.relEnergySame}</td>
              </tr>
              <tr>
                <th scope="row">Fixed, a real row (median of {D.fixedRows})</th>
                <td className="num">{D.rowBlocks}</td>
                <td className="num">{D.fixedArea}</td>
                <td className="num">{D.fixedFlops}</td>
                <td className="num">{D.fixedEnergy}</td>
                <td className="num">{D.relEnergySame}</td>
              </tr>
              <tr>
                <th scope="row">
                  Fixed, one block repeated (median of {D.oneDesigns})
                </th>
                <td className="num">1</td>
                <td className="num">{D.oneArea}</td>
                <td className="num">{D.oneFlops}</td>
                <td className="num">{D.oneEnergy}</td>
                <td className="num">{D.oneRelEnergy}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          We had to throw away the first fixed blocks we built, which were rows
          only one block long. They came out near {D.trapArea} µm², which made
          the reloadable block look {D.trapAreaX} times larger. But in a
          one-block row the accumulator only ever adds to zero, and synthesis
          had removed the binary32 adder from the fixed block altogether. Most
          of that saving was the missing adder; with the adder in place it is
          the {D.oneAreaSavePct}% above. Those {D.trapDesigns} designs are kept
          in the result file and used nowhere.
        </p>

        <h2>For scale</h2>
        <p>
          A decoded token needs {D.macsToken} billion weight
          multiply-accumulates, of which {D.nvMacsToken} billion ({D.nvMacsPct}
          %) are NVFP4 against NVFP4: {D.topK} experts in each of {D.nvLayers}{" "}
          layers, which makes {D.blocksToken} million blocks. One exact-sum
          block at {D.fbPs} ps would need {D.fxLaneSeconds} s for them, and{" "}
          {D.fxEnergyToken} mJ at the energy simulated above, which leaves out
          glitches, memory, wiring and control. The MXFP8 and BF16 parts of the
          model need lanes of their own, which we did not build.
        </p>

        <h2>The earlier post</h2>
        <p>
          An earlier post about this study, which this note replaces, said that a machine built from this block would be{" "}
          {D.oldSpeedLow} to {D.oldSpeedHigh} times as fast for one user as a
          GPU system and give about {D.oldTpj} times the tokens per joule. Both
          figures came from a simulator. Its time per matrix-vector product was
          not derived from this block but taken from the published speed of a
          wafer-scale machine on another model ({D.borrowedUs} µs, with{" "}
          {D.calOps} such products per token).
        </p>
        <p>
          When we ran the same simulator on Llama 3.1 8B for {D.calN} machines
          whose speeds are published, it was within {D.calTol}% of none of them
          (Table 5). For {D.calBounds} of the {D.calN} its figure is only an
          upper bound, which says little, and for the other two it is off by{" "}
          {D.errH200}% and {D.errHc1}%. Errors that large on existing machines
          mean we cannot use it to rank an unbuilt one, so we have withdrawn
          both ratios.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 5. The simulator against published speeds
              <small>
                Llama 3.1 8B, tokens per second for one request; errors computed
                before rounding
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Machine</th>
                <th scope="col">Published by</th>
                <th scope="col" className="num">
                  Published
                </th>
                <th scope="col" className="num">
                  Simulator
                </th>
                <th scope="col" className="num">
                  Error
                </th>
              </tr>
            </thead>
            <tbody>
              {CHECK.map((r) => (
                <tr key={r.machine}>
                  <th scope="row">{r.machine}</th>
                  <td>{r.by}</td>
                  <td className="num">{r.pub}</td>
                  <td className="num">
                    {r.mod}
                    {r.bound ? " (upper bound)" : ""}
                  </td>
                  <td className="num">{r.err}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          The machine was also not one to build, because it kept all {D.fileGb}{" "}
          GB of weights in SRAM on the dies. At the {D.sramDensity} mm² per MiB
          the study allowed (a shipped 7 nm cache die manages {D.sramBasis}),
          that is about {D.storageRound} mm² for storage alone, or{" "}
          {D.storageDies} dies of {D.dieMm2} mm². With its lanes, links and
          control the modelled machine came to {D.dies} dies.
        </p>

        <h2>Limits</h2>
        <ul>
          <li>
            ASAP7 is a predictive open process kit. Its numbers are useful relative
            to one another, but they are not predictions for a foundry process.
            We ran one corner and one placement seed per design, with no clock
            uncertainty or derating in the constraint, no multi-corner sign-off
            and no IR-drop or electromigration analysis.
          </li>
          <li>
            Power leaves out glitches and the memory that supplies the weights.
          </li>
          <li>
            The token rows are realistic, but they are not taken from a forward
            pass of the model.
          </li>
          <li>
            The floating-point accumulator was not optimised. It is a
            single-path adder with no leading-zero anticipation, and it carries
            overflow logic that cannot fire. The exact-sum version is limited by
            a stage we did not touch, so {D.fbPs} ps is not what its loop can
            do.
          </li>
          <li>
            The fixed-weight block is one micro-architecture, a table in front
            of a shared datapath. A mask ROM, or a layout that gives every
            weight its own lane, is a different design, and the repeated-block
            case is the nearest thing to the second that we measured.
          </li>
          <li>
            Only the NVFP4 lane exists. The MXFP8 and BF16 arithmetic of the
            model, its attention and its memory were not built.
          </li>
          <li>
            One expert of the model was downloaded whole (layer 0, expert 0),
            with {D.sampleRows}-row samples from {D.sampleExperts} others. The
            spread over fixed rows is a spread over rows of that one expert.
          </li>
        </ul>

        <h2>Reproducing it</h2>
        <p>
          The scripts, the generated RTL, the fixtures and the result files are
          in the <a href={STUDY}>study&apos;s repository</a> at commit{" "}
          <code>{D.commit}</code>. Running{" "}
          <code>python rtl/nvfp4/run_all.py</code> regenerates the RTL of the
          float version and its variants, runs the checks and the place and
          route (it needs Docker and the <code>openroad/orfs</code> image) and
          writes <code>results/silicon.json</code>. Adding{" "}
          <code>--exact-sum</code> does the same for the exact-sum version and
          the two clock searches. The place-and-route work files are not in the
          repository, but the commands rebuild them. The file{" "}
          <code>rtl/nvfp4/REPORT.md</code> has every design, every search point,
          the constraint file and the tool versions, and{" "}
          <code>docs/note_factsheet.md</code> lists each number of this note
          with its source.
        </p>
        <p>
          The exact-sum runs and the clock searches were made on 25 November
          2026 with a later build of the flow image than the earlier runs. We
          routed the float version at {D.clockPs} ps again with that build, to
          draw Figure 1, and got the committed result: the same {D.picSlack} ps
          of slack and the same {D.picCells} cells.
        </p>
      </div>
    </article>
    </PageFrame>
  );
}
