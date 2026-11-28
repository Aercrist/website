import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { D } from "./data";
import { EnergyBars, KIND, LaneDiagram } from "./figures";
import "../post.css";
import "../note.css";

/* A technical note. Every number comes from ./data.ts (scripts/export_bonsai_note.py reads the
   committed result files of Aercrist/bonsai27-core-study); docs/studies/bonsai-note-factsheet.md has
   one row per number with its source. The layout picture is a render of the routed R2 run at 920 ps. */

const URL = "https://aercrist.com/blog/ternary-bonsai-lane-asap7";
const PUBLISHED = "2026-11-28";
const STUDY = "https://github.com/Aercrist/bonsai27-core-study";
const MODEL = "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF";
const INKLING = "/blog/nvfp4-dot-product-lane-asap7";
const TITLE = "We laid out the ternary inner loop of PrismML’s Ternary Bonsai 2.5 27B";
const SUBTITLE =
  "Reloadable and hard-wired 128-weight lanes on ASAP7, and a per-token budget for weights in HBM, in SRAM and in logic";
const DESCRIPTION = `The ternary lane of Ternary Bonsai 2.5 27B placed and routed on the open ASAP7 kit. A lane hard-wired to one group of weights takes ${D.fOverR2} of the area and energy of a reloadable one (${D.r2Area} µm² at ${D.r2Ps} ps), and weights stored as logic reach ${D.p29} million per mm². With the multipliers, the Hadamard unit and a per-token budget for three ways of holding the weights.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  // Preview only: remove this line at release, when the note is listed and goes in the sitemap.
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
          Technical note · <time dateTime={PUBLISHED}>28 November 2026</time> ·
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
          The language model of <a href={MODEL}>Ternary Bonsai 2.5 27B</a>, the
          open-weight model from PrismML, has {D.params} billion parameters.
          Apart from {D.fullPrecM} million kept in full precision, each weight is
          −1, 0 or +1, with one FP16 scale for every group of {D.groupWeights}{" "}
          weights along the input. A decoded token multiplies all of them once,
          except the {D.embedW} billion of the embedding table, which it only
          looks up. That makes {D.weightTerms} billion weight-times-activation
          terms per token and {D.bytesToken} GB read from memory, and none of
          the terms needs a multiplier.
        </p>
        <p>
          We wrote the inner loop of that arithmetic as a lane that takes one
          group of {D.groupWeights} weights against {D.groupWeights} int8
          activations per clock, and placed and routed ten versions of it on
          ASAP7, the open predictive 7 nm kit. Two are reloadable. Eight are
          hard-wired, each to one group from the model file.
        </p>
        <p>
          A hard-wired lane is still about half a reloadable one. The fixed
          lanes take {D.fAreaMin} to {D.fAreaMax} µm² of cells against{" "}
          {D.r2Area} µm² for the reloadable lane R2, a ratio of {D.fOverR2}, and
          they use {D.fEnergyOverR2} of its energy per weight. Hard-wiring a
          group removes the inputs whose weight is zero, together with their
          registers, and the logic that chooses between x, zero and −x for each
          input. The adder tree stays, and so do the registers on the{" "}
          {D.nonzeroGroup} inputs that are left. Stored this way, the weights
          reach {D.p29} million per mm² of cells, about {D.p29Times} times below
          the {D.p29Central} million we predicted before any layout.
        </p>
        <p>
          We also laid out the multipliers the model needs and its Hadamard
          transform at two of three sizes, and added the blocks up per token for
          three ways of holding the weights. Those totals mostly confirm what one
          would expect, so they get less room here. At batch 1, reading the weights from HBM takes{" "}
          {D.d1Weights} of {D.eD1} mJ per token, with an HBM energy per bit that
          is a lower bound. With every group hard-wired, the model needs{" "}
          {D.diesD3} reticle-sized dies even after the lanes lose their
          registers, and it leaks {D.d3Leak} W. Holding the weights in SRAM on
          the dies takes {D.diesD2} dies at the density of a shipped wafer-scale
          chip, and {D.eD2} mJ per token with the wires counted.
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
            />
          </div>
          <figcaption>
            <b>Figure 1.</b> The reloadable lane R2 after routing at {D.r2Ps} ps,
            with every routing layer drawn. The die is {D.r2DieSide} µm on a
            side. The wide horizontal bands are part of the power grid, and the
            triangles around the edge are the {D.r2Pins} pins: {D.xPortBits}{" "}
            activation bits and {D.wPortBits} weight-code bits come in on every
            clock, which is why the edge is full.
          </figcaption>
        </figure>

        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 1. The ten lanes after routing
              <small>
                ASAP7, RVT cells, typical corner, {D.volt} V, {D.temp} °C; one
                placement seed per run; energy on activations from a run of the
                model, zero weights included
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Lane</th>
                <th scope="col" className="num">
                  Clock, <U>ps</U>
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
                  <td>{r[7]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note__tablenote">
          Cell area leaves out fill and tap cells. The clock is the smallest
          period at which the run closed in a search in steps of {D.stepPs} ps.
          A fixed lane holds the group named in its row. Energy is power times
          the clock period with one group per clock.
        </p>
      </div>

      <div className="note__col">
        <h2>The lane</h2>
        <p>
          PrismML&apos;s CPU kernel for this format quantizes the activations to
          int8 in blocks of {D.subWeights} and forms one integer sum per block
          before any scale is applied. The lane does that part and nothing else
          (Figure 2). It registers {D.groupWeights} activations and the weights
          of one group, forms {D.sums} sums of {D.subWeights} terms and
          registers the {D.sumBits}-bit sums. The FP16 scales are applied
          outside, by the multipliers described further down.
        </p>
        <p>
          Each term is x, zero or −x. The RTL holds a term with its sign bit
          inverted and keeps the +1 of a negated term as a bit of its own, so the
          adders see only unsigned numbers and the offsets come off as one
          constant. Synthesis can then build each sum as one carry-save tree
          with a single carry-propagate adder at the end. There is no reset and
          no enable.
        </p>
        <p>
          R2 takes its weights as two-bit codes, as in PrismML&apos;s PQ2_0
          packing. R1 takes the {D.packedBytes} bytes of a PTQ1_0 group as the
          model file stores them, {D.trits5} weights to a byte in the first{" "}
          {D.qsBytes}, and unpacks them behind the input register. A chip that
          stores weights would want PTQ1_0, at {D.groupBytes} bytes per group
          with the scale, so the budget below uses R1. The fixed lanes take no
          weights at all; each is generated from one group, and only the
          activations whose weight is not zero become inputs.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__scroll" tabIndex={0}>
            <LaneDiagram />
          </div>
          <figcaption>
            <b>Figure 2.</b> The reloadable lane. R2 sends its weight codes
            straight from the input register to the sums; R1 passes its packed
            bytes through the unpacker first. Widths are those of the RTL.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Place and route</h2>
        <p>
          The flow is the one we used for the{" "}
          <Link href={INKLING}>Inkling 2 Small block</Link>,
          OpenROAD-flow-scripts with the RVT cells at the typical corner and
          Yosys synthesis with the hierarchy flattened, at a target utilization
          of {D.util}%. Inputs and outputs get {D.ioPct}% of the clock period as
          external delay, and the constraint has no clock uncertainty. A run
          counts as closed when setup and hold slack are not negative and the
          router reports no violations. Each point of the clock search is one
          run with one placement seed, so we did not measure the spread over
          seeds.
        </p>
        <p>
          R2 meets {D.r2Ps} ps with {D.r2Slack} ps of slack and misses{" "}
          {D.r2FailPs} ps by {D.r2FailBy} ps. R1 needs {D.r1Ps} ps, {D.r1PsPct}%
          longer, and its worst path starts at the register of the packed bytes.
          The unpacker has no pipeline register of its own, so its delay adds to
          that of the adder trees behind it. A pipelined unpacker, or unpacking
          at the SRAM port so that the lanes take two-bit codes, might recover
          most of R2&apos;s clock, but we tried neither.
        </p>
        <p>
          The unpacker adds {D.r1ExtraComb} µm² of combinational area, of which{" "}
          {D.r1Repair} µm² are buffers the tools inserted to repair timing. R1
          still has fewer flip-flops than R2 ({D.r1Flops} against {D.r2Flops}),
          since {D.packedBytes} bytes are fewer bits than {D.groupWeights}{" "}
          two-bit codes. Its additions are written out bit by bit, and a comment
          in the RTL records why: written with a plain +, they became lookahead
          adders, and the unpacker came out of synthesis larger and slower.
        </p>

        <h2>Hard-wired lanes</h2>
        <p>
          The fixed lanes close between {D.fPsMin} and {D.fPsMax} ps. Seven of
          them have {D.fFlops} flip-flops, which is {D.nonzeroGroup} activations
          of {D.xBits} bits plus the {D.sumPortBits} bits of the sums. F2 has{" "}
          {D.f2Flops} and is the largest at {D.fAreaMax} µm², because its group
          holds {D.f2Zeros} zeros where almost every group in the model holds{" "}
          {D.zerosGroup}, which leaves {D.f2Inputs} inputs.
        </p>
        <p>
          Flip-flops are {D.fSeqPct}% of the cell area of F0 and {D.r2SeqPct}%
          of R2. Each non-zero weight is an {D.xBits}-bit term in the tree with
          its own register, and spread over the {D.nonzeroGroup} inputs, the{" "}
          {D.fAreaMean} µm² of a fixed lane is {D.nzWeightUm2} µm² for each
          non-zero weight. Take the registers out and a fixed lane averages{" "}
          {D.fNoRegArea} µm², which still gives only {D.p29NoReg} million
          weights per mm².
        </p>
        <p>
          The energy ratio follows the area: {D.fEnergyMean} fJ per weight on
          average against {D.r2Energy} for R2, with the registers counted in
          both.
        </p>
        <p>
          Measured alone, a lane carries costs that an array would share. Every
          lane here registers its own inputs, {D.groupWeights} or{" "}
          {D.nonzeroGroup} of them, and the flow puts buffers on its ports,
          which take {D.r2PortPct}% of R2&apos;s energy. In a chip, the lanes of
          a column would take the same activations from shared registers and
          wires. The budget&apos;s hard-wired design point removes the lane
          registers for that reason; the reloadable lanes keep theirs, as laid
          out.
        </p>

        <h2>Power</h2>
        <p>
          For activations from the model itself we added a hook to the CPU
          matrix multiply of PrismML&apos;s llama.cpp fork, which writes out the
          int8 activations going into every ternary matrix. We ran one prompt of{" "}
          {D.promptTokens} tokens with {D.decodeSteps} decode steps and greedy
          decoding; the prompt asks the model how a ripple-carry adder differs
          from a carry-save adder. Activations from {D.fTensors} of the{" "}
          {D.rotated} ternary matrices drive the lanes, each weight group
          against the activation group at the same position of a token.
        </p>
        <p>
          Power is OpenSTA&apos;s <code>report_power</code> on the routed netlist
          with extracted parasitics, and the activity comes from a{" "}
          {D.vcdClocks}-clock gate-level simulation in Icarus without delays, so
          glitches are not counted. R2 draws {D.r2Total} mW, of which{" "}
          {D.r2Clock} mW is the clock tree. Per group that is {D.r2Group} pJ and
          per weight {D.r2Energy} fJ, which drops to {D.r2NoPort} fJ without the
          port buffers. R1 uses {D.r1Energy} fJ per weight.
        </p>
        <p>
          The model&apos;s activations changed the result little. The
          reloadable lanes draw within {D.rRealPct}% of a run on Gaussian values
          quantized as the runtime does it, and the fixed lanes draw{" "}
          {D.fRealLow}% to {D.fRealHigh}% less. The two sets have a similar mean
          magnitude ({D.realMeanAbs} against {D.synMeanAbs}) and the same share
          of zeros, {D.realZeroPct}%, although we did not compare their toggle
          rates.
        </p>

        <h2>Multipliers and the Hadamard unit</h2>
        <p>
          The lane&apos;s integer sums still have to be multiplied by the
          scales, and attention and the DeltaNet state need true multiplies of
          one activation by another. We laid out {D.bits16} × {D.bits16} and{" "}
          {D.bits16} × {D.bits4} signed multipliers, and multiply-accumulate
          units of the same widths with {D.macAcc16}-bit and {D.macAcc4}-bit
          sums, each doing one operation per clock (Table 2). The multiplier is
          the <code>*</code> of SystemVerilog, so its structure is what
          synthesis chose. Yosys ran no Booth recoding and built the {D.bits16}{" "}
          × {D.bits16} product with {D.multFa} full-adder and {D.multHa}{" "}
          half-adder cells.
        </p>
        <p>
          That multiplier closes at {D.mult_s16x16Ps} ps and fails at{" "}
          {D.multFailPs} ps. On uniform random operands a multiply costs{" "}
          {D.mult_s16x16E} fJ, {D.multOverLane} times one weight in R2, and on
          the operands of the model&apos;s scale multiplies (the lane sums
          against the significands of the activation scales) it costs{" "}
          {D.multScaleE} fJ. These integer units stand in for the
          runtime&apos;s arithmetic, which does the scale multiplies, attention
          and the state update in floating point.
        </p>
        <p>
          The model stores its weights in a rotated basis. Before each of its{" "}
          {D.rotated} ternary matrices the runtime flips signs in the activation
          vector and applies a Walsh-Hadamard transform in blocks of{" "}
          {D.n1024} values. Matrices that read the same input can share a
          transform, which leaves {D.hadBlocks} transforms and {D.hadAddSub}{" "}
          million additions and subtractions per token, {D.hadOpsPct}% of the
          weight terms. Our unit is folded, with N registers of {D.bits16} +
          log2 N bits and N/2 add-subtract pairs doing one pass per clock. It
          works on integers and does not scale the result, whereas the runtime
          works in floating point.
        </p>
        <p>
          At N = {D.n64} the unit closes at {D.h64Ps} ps in {D.h64Area} µm², at{" "}
          {D.h64Op} fJ per add or subtract on Gaussian inputs. At N = {D.n256}{" "}
          every input and output is a pin, {D.h256Pins} in all, more than the
          lane floorplan has room for ({D.h256Slots}), and a larger die ran the
          router out of memory. With pins on two more metal layers and a smaller
          die at {D.h256Util}% utilization it routed, and it closes at{" "}
          {D.h256Ps} ps in {D.h256Area} µm².
        </p>
        <p>
          N = {D.n1024}, the size the model uses, has {D.h1024Pins} signal pins
          against {D.h1024Slots} positions in the lane floorplan. With four pin
          layers and {D.h1024Util}% utilization the run stopped at its{" "}
          {D.h1024Limit} s time limit in placement and was never routed. Its
          figures are estimated from a straight line in log2 N through the two
          measured sizes: {D.h1024E} fJ per add or subtract, {D.h1024Pair} µm²
          per add-subtract pair and {D.h1024Ps} ps.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 2. Multipliers and Hadamard units after routing
              <small>
                same flow, corner and power method as the lanes; registered
                inputs and outputs
              </small>
            </caption>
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
          times a published constant, except the Hadamard lines, which rest on
          the N = {D.n1024} estimate. All of it can be redone with a calculator
          from <code>results/budget.json</code>.
        </p>
        <p>
          D1 keeps the weights, the KV cache, the DeltaNet state and the
          embedding table in HBM, and needs {D.lanesR1} R1 lanes at {D.clockD1}{" "}
          MHz and {D.stacks} HBM3E stacks for {D.hbmNeed} TB/s. D2 has the same
          lanes with all of it in SRAM on the dies, tiled so that each lane sits
          at the centre of the {D.tileMb} MB that holds its share of the
          weights, so that no weight crosses more than a tile. D3 hard-wires each of the {D.lanesD3} groups a token
          multiplies into a lane of its own and keeps the rest in SRAM. The
          model file has {D.groupsAll} groups; the difference is the embedding
          table, which D3 stores like D2.
        </p>
        <p>
          HBM costs {D.hbmPj} pJ per bit, the figure O&apos;Connor et al.
          (NVIDIA) give for HBM2 in &ldquo;Fine-Grained DRAM&rdquo; (MICRO 2017),
          which we use as a lower bound for HBM3E. SRAM reads cost {D.sramPj} pJ
          per {D.sramWord} bits, from the {D.sramMb} MB array at 7 nm in Jouppi
          et al., &ldquo;Ten Lessons From Three Generations Shaped Google&apos;s
          TPUv4i&rdquo; (ISCA 2021). SRAM area follows Cerebras WSE-3, {D.wseGb}{" "}
          GB of SRAM on {D.wseArea} mm² with its cores and fabric (Lie, Hot
          Chips 2024), which gives {D.sramShipped} MB per mm². The {D.sramCell}{" "}
          µm² bit cell of Chang et al. (TSMC, ISSCC 2020) gives the lower bound.
          On-chip wires cost {D.wireFj} fJ per bit per mm, from Dally&apos;s
          &ldquo;On the Model of Computation: Point&rdquo; (CACM 2022), which
          puts moving {D.sramWord} bits 1 mm at {D.wirePj64} pJ; Dally et al.,
          &ldquo;Hardware-Enabled Artificial Intelligence&rdquo; (VLSI 2018),
          give {D.wireLo} to {D.wireHi} fJ. These constants come from different
          nodes and years, so the totals are first-order.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 3. The budget per token for three design points
              <small>
                batch 1, decode, {D.tokS} tok/s, {D.ctx} tokens of context, FP16
                KV cache; energy in mJ per token, area in mm²
              </small>
            </caption>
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
        <p className="note__tablenote">
          Each value has the significant figures of its least precise input:
          three for measured values and the HBM figure, two where a line rests
          on the SRAM read energy, the WSE-3 density, the wire energy or the
          leakage, and one for the Hadamard estimate. A column therefore need
          not add up exactly to its total. &ldquo;Measured × counted&rdquo; is a
          measured energy or area times a count from the file headers;
          &ldquo;cited × counted&rdquo; uses a published constant instead. The
          embedding row read, under a microjoule, is in the totals only. An
          exposure field is {D.reticleW} mm × {D.reticleH} mm, {D.reticle} mm²;
          dies are whole fields, with no yield or spacing. D1&apos;s weights sit
          in the HBM stacks, so its area is the logic alone.
        </p>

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
            <b>Figure 3.</b> Energy per token from Table 3, grouped by kind. The
            arithmetic is {D.arithD1} mJ in D1 and D2; in D1 it is lost under
            the HBM energy. Hover a segment for its value.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Weights in HBM</h2>
        <p>
          In D1, because every token reads all the weights it multiplies from the stacks,{" "}
          {D.d1Weights} of the {D.eD1} mJ per token is the HBM reading the
          weights, {D.kvD1} mJ the KV cache and the state, and {D.d1Logic}{" "}
          mJ the logic die, in {D.aD1} mm² of counted cells.
        </p>
        <p>
          The {D.hbmPj} pJ per bit is a lower bound. Olgun et al. (ETH Zurich),
          &ldquo;Understanding the Power Consumption of Modern High Bandwidth
          Memory&rdquo; (arXiv:2610.14244), model HBM4 at {D.wiHbmPj} pJ per bit
          at {D.pin48} Gb/s per pin and put HBM3E above HBM4 at equal pin speed;
          with that figure D1 needs {D.wiHbmE} mJ per token. The same paper puts
          HBM4 at {D.pin80} Gb/s, {D.wiHbmPj2} pJ per bit, within {D.pinPct}% of
          HBM3E at {D.pin64} Gb/s, and with that figure D1 needs {D.wiHbmE2} mJ.
        </p>
        <p>
          Batch 1 is the worst case for D1, since requests decoded together
          share one read of the weights while the KV cache, the state and the
          arithmetic stay per token. At the same total rate, D1 needs{" "}
          {D.b8D1} mJ per token at batch {D.batch8} and {D.b32D1} mJ at batch{" "}
          {D.batch32}.
        </p>
        <p>
          The stacks draw {D.d1HbmW} W at {D.tokS} tokens per second. Part of
          that is spent in the PHY on the logic die, and we have no source for
          the split. The counted logic runs at {D.d1Density} W/mm², above the{" "}
          {D.densityFlag} W/mm² the study uses as a flag without a source,
          though the die of a chip with {D.stacks} HBM interfaces is sized by
          those interfaces, which are not counted.
        </p>

        <h2>Weights in SRAM</h2>
        <p>
          Each of D2&apos;s {D.lanesR1} lanes sits in a tile {D.tileSide} mm on
          a side at the WSE-3 density, so a weight bit travels {D.tileDist} mm
          on average. Reading the weights costs {D.d2Read} mJ per token, the
          wires from the banks to the lanes {D.d2WireW} mJ, and broadcasting{" "}
          {D.actValues} million activation values to every lane {D.d2WireA} mJ,
          for {D.eD2} mJ in all. With every lane in one place the weights would
          travel {D.wiCenDist} mm on average and D2 would need {D.wiCenTot} mJ
          per token, which is why it is tiled.
        </p>
        <p>
          At the WSE-3 density, which includes the cores and fabric of that chip, D2 needs {D.aD2} mm², {D.diesD2} reticle-sized
          dies and {D.d2OverWse} of the silicon of the WSE-3 itself. Bit cells
          alone give {D.aD2Low} mm² and {D.diesD2Low} dies, and so does the{" "}
          {D.wiMacro} Mbit per mm² macro density TSMC reported for its N2 SRAM
          at ISSCC 2025. The links between the dies are not counted. Nor is SRAM
          leakage, for which we found no published figure per bit at these
          nodes; leaving it out favours D2, which holds about {D.sramRatio}{" "}
          times the SRAM of D3. At batch {D.batch8} D2 needs {D.b8D2} mJ per
          token and at batch {D.batch32} {D.b32D2} mJ.
        </p>

        <h2>Weights as logic</h2>
        <p>
          D3 needs one fixed lane for each of the {D.lanesD3} groups a token multiplies. As laid
          out, every lane registers its own inputs and sums, which an array of
          that size would not, so the headline count takes the lanes without
          their registers ({D.fNoRegArea} µm² on average) and assumes the inputs
          come from registers shared along a column, whose wires are in the
          budget. That gives {D.aD3} mm² and {D.diesD3} reticle-sized dies,{" "}
          {D.d3OverWse} times the silicon of the WSE-3. Putting sum registers
          back would add {D.sumRegMm2} mm² ({D.diesSum} dies), and the lanes as
          laid out need {D.diesD3Meas} dies.
        </p>
        <p>
          Each lane computes once per token, for one clock of {D.busyNs} ns in
          every {D.tokMs} ms at {D.tokS} tokens per second, and leaks for the
          rest. Without registers a lane leaks about {D.leakNoReg} nW at the
          typical corner, so the lanes leak {D.d3Leak} W at any rate, while the
          lanes as laid out leak {D.d3LeakMeas} W. At {D.tokS} tokens per second the
          leakage is {D.d3Leak} mJ per token, {D.d3LeakPct}% of D3&apos;s
          energy, against {D.d3Lanes} mJ of switching in the lanes themselves.
          No power gating was designed.
        </p>
        <p>
          The switching energy is kept as measured, registers included, because
          the power report charges an input net&apos;s switching to the register
          that drives it.
        </p>

        <h2>Predictions</h2>
        <p>
          Before any layout we froze {D.predAll} predictions, on{" "}
          {D.predFrozen}. Of the {D.predTested} that these blocks and this
          budget can test, {D.predInside} fell inside their ranges (Table 4),
          and {D.predEstimated} of the verdicts rest on the N = {D.n1024}{" "}
          estimate. The ranges were wide, so the count says little on its own.
        </p>
        <p>
          The two predictions about hard-wired lanes went opposite ways. P28,
          the area of a fixed lane over a reloadable one, was close at{" "}
          {D.fOverR2} against a central 0.5; the basis we wrote for it says a
          fixed group drops the zero inputs and the select logic while the adder
          tree stays, which is what the layouts show. P29, the density of
          weights as logic, missed by about {D.p29Times} times, because its basis
          was a published density for weights stored as logic rather than our
          own lane. P30, the area of D2 over D3, follows from it at {D.p30}{" "}
          against a low end of {D.p30Low}.
        </p>
        <p>
          P25, the Hadamard share of the arithmetic energy, came out at{" "}
          {D.p25}% against a low end of {D.p25Low}%. The transform is{" "}
          {D.hadOpsPct}% of the operations, and an add or subtract in it costs
          about {D.hadOverLane} times a weight term in R1 ({D.h1024E} against{" "}
          {D.r1Energy} fJ). P31, the dies in D2, sits inside its range at{" "}
          {D.diesD2} with SRAM at the WSE-3 density, and would have missed at{" "}
          {D.diesD2Low} with bit cells.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 4. The predictions these results can test
              <small>
                frozen on {D.predFrozen}; central value with the range in
                brackets; &ldquo;estimated&rdquo; marks a verdict that rests on
                the Hadamard unit at N = {D.n1024}
              </small>
            </caption>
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
      </div>

      <div className="note__col">
        <h2>Checks</h2>
        <p>
          Each lane was simulated in Verilator and in Icarus against a NumPy
          reference of the runtime&apos;s integer arithmetic, with no mismatch:{" "}
          {D.vR2} vectors for R2, {D.vR1} for R1 and {D.vF} for each fixed lane.
          The reloadable lanes ran on {D.vRealGroups} groups from {D.vTensors}{" "}
          tensors of the model file, and also on made-up weights that put every
          byte value in every position of a packed group. The reference itself
          matched PrismML&apos;s compiled C kernel on {D.kWeights} decoded
          weights and {D.kSums} sums. In RTL simulation the {D.bits16} ×{" "}
          {D.bits16} multiplier went through {D.vMult} vectors and the Hadamard
          unit through {D.vHad64}, {D.vHad256} and {D.vHad1024} transforms at
          the three sizes.
        </p>
        <p>
          After routing, each netlist was simulated again at gate level without
          delays, besides the power runs: {D.glR2} vectors for each reloadable
          lane, {D.glF} for each fixed lane, {D.glMult} for the {D.bits16} ×{" "}
          {D.bits16} multiplier and {D.glHad} transforms for each of the two
          routed Hadamard units, all with no mismatch.
        </p>
        <p>
          There is no formal proof. The RTL, its references and its checkers
          were all produced by AI agents from one specification in one
          pipeline, so the comparison with PrismML&apos;s kernel is the only
          check with a different author.
        </p>

        <h2>Limits</h2>
        <ul>
          <li>
            The Hadamard unit at N = {D.n1024} was not laid out. Its energy,
            area and clock are a straight line in log2 N through the N ={" "}
            {D.n64} and N = {D.n256} results; at most {D.estEnergyMax}% of any
            energy total and {D.estAreaD1}% of D1&apos;s area rest on it.
          </li>
          <li>
            ASAP7 is a predictive academic kit, and we ran one corner ({D.volt}{" "}
            V, {D.temp} °C) and one placement seed per run, with no clock
            uncertainty, no multi-corner sign-off and no IR-drop analysis. The
            ratios between blocks are firmer than the absolute figures.
          </li>
          <li>
            The budget mixes sources: ASAP7 logic, a 7 nm SRAM read energy, a
            shipped chip&apos;s SRAM density, an HBM2 energy for HBM3E and a
            wire energy with no node stated.
          </li>
          <li>
            Power comes from zero-delay gate-level simulation, so glitches are
            missing. The leakage that dominates D3 is from the typical corner.
          </li>
          <li>
            The {D.bits16}-bit integer units stand in for the floating-point
            scale multiplies, attention, DeltaNet state update and Hadamard
            transform of the runtime. Floating-point units were not costed, and
            whether integer arithmetic keeps the model&apos;s output was not
            tested.
          </li>
          <li>
            The activations come from one prompt of {D.promptTokens} tokens on a
            CPU build of the runtime, and {D.fTensors} of {D.rotated} matrices
            drive the lanes.
          </li>
          <li>
            The budget leaves out the DeltaNet block in fixed point, the vision
            tower, prefill, links between dies, the wires from the HBM
            interfaces to the lanes in D1, gathering the outputs of the lanes,
            control, the clock tree outside the measured blocks, I/O including
            the HBM interfaces, test logic, the reduction of group sums across a
            row, normalization, softmax, SiLU, RoPE and the other elementwise
            work, the convolution state, SRAM leakage, leakage of the idle
            multipliers and Hadamard unit, and the draft head.
          </li>
          <li>Nothing was taped out or measured on silicon.</li>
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
          files record, and a first call takes hours. The activation dump is not
          kept, but the hook is <code>tools/dump_activations.patch</code> and{" "}
          <code>results/lane.json</code> holds the command that recreates it.
          Figure 1 is a render of the routed R2 run at {D.r2Ps} ps, the run
          whose timing report gives the committed {D.r2Slack} ps of slack.
        </p>
      </div>
    </article>
  );
}
