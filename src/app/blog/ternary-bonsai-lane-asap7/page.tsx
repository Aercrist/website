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
const PUBLISHED = "2026-11-27";
const STUDY = "https://github.com/Aercrist/bonsai27-core-study";
const MODEL = "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF";
const INKLING = "/blog/nvfp4-dot-product-lane-asap7";
const TITLE = "We laid out the ternary inner loop of PrismML’s Ternary Bonsai 2.5 27B";
const SUBTITLE =
  "Reloadable and hard-wired 128-weight lanes on ASAP7, and a per-token budget for weights in HBM, in SRAM and in logic";
const DESCRIPTION = `The ternary lane of Ternary Bonsai 2.5 27B placed and routed on the open ASAP7 kit, reloadable (${D.r2Ps} ps, ${D.r2Area} µm²) and hard-wired to real weights (${D.fAreaMin} to ${D.fAreaMax} µm²), with power on real activations, the multipliers, the Hadamard unit, and a per-token budget for three ways of holding the weights.`;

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
          Technical note · <time dateTime={PUBLISHED}>27 November 2026</time> ·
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
          <a href={MODEL}>Ternary Bonsai 2.5 27B</a>, the open-weight language
          model from PrismML, has {D.params} billion parameters. Every weight
          in its matrices is −1, 0 or +1, and each group of {D.groupWeights}{" "}
          weights along the input shares one FP16 scale. A decoded token uses
          every weight once, which comes to {D.weightTerms} billion
          weight-times-activation terms and {D.bytesToken} GB read from memory,
          but none of those terms needs a multiplier. We wrote the inner loop as
          a lane that takes one group of {D.groupWeights} weights against{" "}
          {D.groupWeights} int8 activations per clock, and placed and routed ten
          versions of it on ASAP7, the open predictive 7 nm kit. We then laid out
          the multipliers and the Hadamard transform the rest of the model
          needs, and measured power with activations from a run of the model.
          The sum per token is worked out for three ways of holding the weights.
        </p>
        <p>
          The reloadable lane R2, which takes two-bit weight codes, closes at{" "}
          {D.r2Ps} ps at the typical corner ({D.volt} V, {D.temp} °C). It has{" "}
          {D.r2Area} µm² of standard cells and uses {D.r2Energy} fJ per weight on
          real activations. Lanes hard-wired to one real group of weights, F0 to
          F7, take {D.fAreaMin} to {D.fAreaMax} µm², {D.fOverR2} of R2&apos;s
          area, at {D.fEnergyMin} to {D.fEnergyMax} fJ per weight. Multiplied out
          to the whole model the picture turns over, since the model has{" "}
          {D.lanesD3} groups. A chip with every group hard-wired needs {D.aD3}{" "}
          mm² of cells, or {D.diesD3} reticle-sized dies, and its idle lanes leak{" "}
          {D.d3Leak} W at {D.tokS} tokens per second. Keeping the
          weights in on-die SRAM comes to {D.diesD2} dies and about {D.eD2} mJ
          per token. Streaming them from HBM costs {D.eD1} mJ per token, of which{" "}
          {D.d1Weights} mJ is the HBM reading the weights.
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
                placement seed per run; energy on real activations, zeros
                included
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
          A fixed lane holds the group named in its row, from the model file.
          Energy is power times the clock period with one group per clock.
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
          adders see only unsigned numbers. The offsets then come off as one
          constant, and synthesis can build each sum as one carry-save tree
          with a single carry-propagate adder at the end. There is no reset and
          no enable.
        </p>
        <p>
          The weights arrive in one of two forms. R2 takes two-bit codes, as in
          PrismML&apos;s PQ2_0 packing. R1 takes the {D.packedBytes} bytes of a
          PTQ1_0 group as the model file stores them, {D.trits5} weights to a
          byte in the first {D.qsBytes}, and unpacks them behind the input
          register. A chip that stores weights would want PTQ1_0, which
          needs {D.groupBytes} bytes per group with the scale, so the budget
          below uses R1. The fixed lanes take no weights at all. Each is
          generated from one real group, and only the activations whose weight
          is not zero become inputs.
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
          router reports no violations, and each point of the clock search is
          one run with one placement seed.
        </p>
        <p>
          R2 meets {D.r2Ps} ps with {D.r2Slack} ps of slack and misses{" "}
          {D.r2FailPs} ps by {D.r2FailBy} ps. R1 needs {D.r1Ps} ps, {D.r1PsPct}%
          longer. Its worst path starts at the register of the packed bytes,
          while R2&apos;s starts at the register of the weight codes, and both
          end at a sum register. The unpacker turns each byte into its base-3 digits
          with a chain of five small additions, and it adds {D.r1ExtraComb} µm²
          of combinational cells. R1 still has fewer flip-flops than R2 (
          {D.r1Flops} against {D.r2Flops}), since {D.packedBytes} bytes are
          fewer bits than {D.groupWeights} two-bit codes. The additions are
          written out bit by bit. A comment in the RTL records why: written with
          a plain +, they became lookahead adders, and the unpacker came out of
          synthesis larger and slower.
        </p>
        <p>
          The fixed lanes close between {D.fPsMin} and {D.fPsMax} ps. They are
          smaller than R2 because a third of their inputs are gone and nothing
          selects between x, zero and −x. The adder tree and the registers stay. Seven of them have {D.fFlops} flip-flops, which is{" "}
          {D.nonzeroGroup} activations of {D.xBits} bits plus the{" "}
          {D.sumPortBits} bits of the sums. F2 has {D.f2Flops} and is the
          largest at {D.fAreaMax} µm². Its group holds {D.f2Zeros} zeros where
          almost every group in the model holds {D.zerosGroup}, so it has{" "}
          {D.f2Inputs} inputs. In F0 the flip-flops are {D.fSeqPct}%
          of the cell area.
        </p>

        <h2>Power on real activations</h2>
        <p>
          For real data we added a hook to the CPU matrix multiply of
          PrismML&apos;s llama.cpp fork, which writes out the int8 activations
          going into every ternary matrix. We ran one
          prompt of {D.promptTokens} tokens with {D.decodeSteps} decode steps and
          greedy decoding; the prompt asks the model how a ripple-carry adder
          differs from a carry-save adder. Activations from {D.fTensors} of the{" "}
          {D.rotated} matrices drive the lanes, each weight group against the
          activation group at the same position of a token.
        </p>
        <p>
          Power is OpenSTA&apos;s <code>report_power</code> on the routed netlist
          with extracted parasitics, and the activity comes from a{" "}
          {D.vcdClocks}-clock gate-level simulation in Icarus. That simulation
          has no delays, so glitches are not counted. R2 draws {D.r2Total} mW,
          which is {D.r2Group} pJ per group or {D.r2Energy} fJ per weight, and{" "}
          {D.r2Clock} mW of it is the clock tree. The figure includes the
          buffers the flow puts on the ports; without them R2 uses {D.r2NoPort}{" "}
          fJ per weight. R1 uses {D.r1Energy} fJ and the fixed lanes{" "}
          {D.fEnergyMin} to {D.fEnergyMax}, so a fixed lane spends{" "}
          {D.fEnergyOverR2} of R2&apos;s energy on a group, which is also its
          area ratio.
        </p>
        <p>
          Real activations changed little. The reloadable lanes draw within{" "}
          {D.rRealPct}% of a run on Gaussian values quantized as the runtime
          does it, and the fixed lanes draw {D.fRealLow}% to {D.fRealHigh}% less.
          The two sets are alike where it matters for switching, since the real
          int8 values have a mean magnitude of {D.realMeanAbs} and the synthetic
          ones of the checks {D.synMeanAbs}.
        </p>

        <h2>Multipliers and the Hadamard unit</h2>
        <p>
          The lane produces integer sums that still have to be multiplied by the
          scales, and attention and the DeltaNet state need true multiplies of
          one activation by another. We laid out {D.bits16} × {D.bits16} and{" "}
          {D.bits16} × {D.bits4} signed multipliers, and multiply-accumulate
          units of the same widths with {D.macAcc16}-bit and {D.macAcc4}-bit
          sums, each doing one operation per clock (Table 2). The multiplier is
          the <code>*</code> of SystemVerilog, so its structure is what
          synthesis chose. Yosys ran no Booth recoding and built the {D.bits16}{" "}
          × {D.bits16} product from {D.multFa} full adders and {D.multHa} half
          adders, with a Kogge-Stone adder at the end.
        </p>
        <p>
          That multiplier closes at {D.mult_s16x16Ps} ps and fails at{" "}
          {D.multFailPs} ps. On uniform random operands a multiply costs{" "}
          {D.mult_s16x16E} fJ, {D.multOverLane} times one weight in R2. On the
          operands of the real scale multiplies, which are the lane sums against
          the significands of the activation scales, it costs {D.multScaleE} fJ.
          These integer units stand in for the runtime&apos;s arithmetic, which
          does the scale multiplies, attention and the state update in floating
          point.
        </p>
        <p>
          The model also stores its weights in a rotated basis. Before each of{" "}
          {D.rotated} matrices the runtime flips signs in the activation vector
          and applies a Walsh-Hadamard transform in blocks of {D.n1024} values.
          Matrices that read the same input can share a transform, which leaves{" "}
          {D.hadBlocks} transforms and {D.hadAddSub} million additions and
          subtractions per token, {D.hadOpsPct}% of the weight terms. Our unit is
          folded, with N registers of {D.bits16} + log2 N bits and N/2
          add-subtract pairs doing one pass per clock. It works on integers and
          does not scale the result, whereas the runtime works in floating
          point.
        </p>
        <p>
          At N = {D.n64} the unit closes at {D.h64Ps} ps in {D.h64Area} µm², at{" "}
          {D.h64Op} fJ per add or subtract on Gaussian inputs. N = {D.n256} was
          harder, and not because of its logic. Every input and output of the
          unit is a pin, {D.h64Pins} at N = {D.n64} and {D.h256Pins} at N ={" "}
          {D.n256}, but the lane floorplan has room for {D.h256Slots}. A die
          large enough for the pins on two layers ({D.h256TryUtil}% utilization)
          was killed twice in detailed routing by the out-of-memory killer, the
          second time on one thread with {D.h256Rss} kB resident, on a machine
          with {D.machineGb} GB and no swap. One thread used as much memory as
          two, so we made the die smaller instead, with pins on M6 and M7 as
          well as M4 and M5. At {D.h256Util}% utilization and {D.h256Side} µm on
          a side it routed, and it closes at {D.h256Ps} ps in {D.h256Area} µm².
        </p>
        <p>
          N = {D.n1024}, the size the model uses, has {D.h1024Pins} signal pins
          against {D.h1024Slots} positions in the lane floorplan. With four pin
          layers and {D.h1024Util}% utilization the run stopped at its{" "}
          {D.h1024Limit} s time limit in placement. It was never routed, so its
          numbers are estimated from a straight line in log2 N through the two
          measured points, which gives {D.h1024E} fJ per add or subtract,{" "}
          {D.h1024Pair} µm² per add-subtract pair and {D.h1024Ps} ps.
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
          The budget adds up what the measured blocks and a few cited constants
          come to per decoded token, for one request at {D.tokS} tokens per
          second and {D.ctx} tokens of context, with an FP16 KV cache. The rate
          is a choice, the same for all three design points. Every line is a
          count from the model&apos;s file headers times a measured energy or
          area, or times a cited constant, so it can be redone with a calculator
          from <code>results/budget.json</code>.
        </p>
        <p>
          D1 keeps the weights, the KV cache and the DeltaNet state in HBM, and
          needs {D.lanesR1} R1 lanes at {D.clockD1} MHz and {D.stacks} HBM3E
          stacks for {D.hbmNeed} TB/s. D2 has the same lanes and holds all of it
          in SRAM on the dies. D3 hard-wires every group of the model into a
          lane of its own, {D.lanesD3} of them, and keeps the rest in SRAM. HBM
          costs {D.hbmPj} pJ per bit, a figure NVIDIA published for HBM2. SRAM
          reads cost {D.sramPj} pJ per {D.sramWord} bits, from Google&apos;s
          TPUv4i paper for a {D.sramMb} MB array at 7 nm, and SRAM area is
          TSMC&apos;s N5 bit cell of {D.sramCell} µm², without periphery.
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
            </tbody>
          </table>
        </div>
        <p className="note__tablenote">
          Each value is rounded to the precision of its least precise input,
          which is two figures where a line rests on the SRAM constants or on
          leakage. A column therefore need not add up exactly to its total. &ldquo;Measured ×
          counted&rdquo; is a measured energy or area times a count from the file
          headers; &ldquo;cited × counted&rdquo; uses a published constant
          instead. The Hadamard lines rest on the N = {D.n1024} estimate. An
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
            <b>Figure 3.</b> Energy per token from Table 3, grouped by kind. In
            D2 the arithmetic is {D.arithD1} mJ of the {D.eD2}; in D1 the same
            arithmetic is hidden under the HBM energy. Hover a segment for its
            value.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <h2>Weights as logic</h2>
        <p>
          D3 is a negative result. A fixed lane holds {D.groupWeights} weights in{" "}
          {D.fAreaMean} µm² of cells, which is {D.p29} million weights per mm²,
          and the prediction we froze before any layout put this between{" "}
          {D.p29Low} and {D.p29High} million. It treated hard-wired weights as a
          dense store. But a fixed lane is still an adder tree with a register
          on every input, and each non-zero weight is an {D.xBits}-bit term in
          that tree. Spread over {D.nonzeroGroup} inputs, the {D.fAreaMean} µm²
          comes to {D.nzWeightUm2} µm² for each non-zero weight. Folding a weight
          into the logic removes only the selection between x, zero and −x. With
          the lanes&apos; registers taken out, D3 would still need{" "}
          {D.diesD3Comb} dies.
        </p>
        <p>
          The leakage follows from the count. Each fixed lane leaks about{" "}
          {D.leakNw} nW at the typical corner and computes once per token, for
          one clock of {D.busyNs} ns in every {D.tokMs} ms at {D.tokS} tokens
          per second. Across {D.lanesD3} lanes the idle leakage comes to{" "}
          {D.d3Leak} mJ per token, {D.d3LeakPct}% of D3&apos;s energy, against{" "}
          {D.d3Lanes} mJ of switching in the lanes themselves. No power gating
          was designed, and the leakage comes from a predictive kit at one
          corner, so we would read the {D.d3Leak} W as an order of magnitude.
        </p>

        <h2>Weights in SRAM</h2>
        <p>
          D2 is plausible on these numbers. The weights take {D.d2SramW} mm² of
          SRAM bit cells. With the KV cache, the state and the logic the total
          is about {D.aD2} mm², or {D.diesD2} dies of one exposure field.
          Reading the weights costs {D.d2Weights} mJ per token and the whole
          token about {D.eD2} mJ. The area is a lower bound, because it counts
          bit cells only. At the macro density TSMC reports for the same bit
          cell with its periphery in N2, {D.wiMacro} Mbit per mm², it grows to{" "}
          {D.wiMacroA} mm² and still fits on {D.diesD2} dies. Reads from small{" "}
          {D.sramKb} KB arrays next to each lane, at {D.wiSram8} pJ per{" "}
          {D.sramWord} bits in the
          same TPUv4i table, would bring the token down to {D.wiSramE} mJ. The
          dies need links between them, which are not counted, and neither are
          SRAM leakage and periphery.
        </p>

        <h2>Weights in HBM</h2>
        <p>
          D1 is dominated by the memory. Of {D.eD1} mJ per token, {D.d1Weights}{" "}
          mJ is the HBM reading the weights and {D.kvD1} mJ the KV cache and the
          state. Only {D.d1Logic} mJ is spent on the logic die, in {D.aD1} mm²
          of counted cells. At {D.tokS} tokens per second the {D.stacks} stacks
          dissipate {D.d1HbmW} W, {D.d1StackW} W each. The figure is high for a
          stack, and it comes from an HBM2 energy per bit, since we found no
          primary per-bit figure for HBM3E. A modelled HBM4
          read energy of {D.wiHbmPj} pJ per bit, which the same paper puts below
          HBM3E, would take D1 to {D.wiHbmE} mJ per token. The counted logic
          runs at {D.d1Density} W/mm², above the {D.densityFlag} W/mm² the study
          flags, though the die of a chip with {D.stacks} HBM interfaces is set
          by those interfaces, and they are not counted.
        </p>

        <h2>Predictions</h2>
        <p>
          Before any of this was laid out we froze {D.predAll} predictions, on{" "}
          {D.predFrozen}. Of the {D.predTested} that these blocks and this budget
          can test, {D.predInside} fell inside their ranges (Table 4), and the
          four misses all came out below. P29 is the density of weights as
          logic, discussed above, and P30, the area of D2 over D3 ({D.p30}{" "}
          against a central {D.p30Central}), follows from it. P31 put D2 at{" "}
          {D.p31Low} to {D.p31High} dies, central {D.p31Central}, scaling from
          the design in our Inkling study, which held about {D.p31BasisGbit}{" "}
          Gbit of SRAM per die. With bit-cell density or with the macro density
          the weights fit on {D.diesD2}.
        </p>
        <p>
          P25, the Hadamard share of the arithmetic energy, came out at{" "}
          {D.p25}% against a low end of {D.p25Low}%. The transform is{" "}
          {D.hadOpsPct}% of the operations, and an add or subtract in it costs
          about {D.hadOverLane} times a weight term in R1 ({D.h1024E} against{" "}
          {D.r1Energy} fJ), and that is too little to lift it into the range. That
          value rests on the N = {D.n1024} estimate.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 4. The predictions these results can test
              <small>
                frozen on {D.predFrozen}; central value with the range in
                brackets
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
          The reloadable lanes ran on {D.vRealGroups} real groups from{" "}
          {D.vTensors} tensors, and also on made-up weights that put every byte
          value in every position of a packed group. The reference itself
          matched PrismML&apos;s compiled C kernel on {D.kWeights} decoded
          weights and {D.kSums} sums. Every routed netlist was simulated again
          at gate level ({D.glR2} vectors for R2, besides the power runs) and
          gave the same results, and so did the {D.bits16} × {D.bits16}{" "}
          multiplier on {D.vMult} vectors and the Hadamard RTL on {D.vHad64},{" "}
          {D.vHad256} and {D.vHad1024} transforms at the three sizes.
        </p>
        <p>
          There is no formal proof. The RTL, its references and its checkers
          were all produced by AI agents from one specification, so the
          comparison with PrismML&apos;s kernel is the only check with a
          different author.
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
            ASAP7 is a predictive academic kit, so its numbers are useful
            relative to one another and are not predictions for a foundry
            process. We ran one corner ({D.volt} V, {D.temp} °C) and one
            placement seed per run, with no clock uncertainty, no multi-corner
            sign-off and no IR-drop analysis.
          </li>
          <li>
            Power comes from zero-delay gate-level simulation, so glitches are
            missing, and adder trees and multipliers glitch. The leakage that
            dominates D3 is from the typical corner.
          </li>
          <li>
            The {D.bits16}-bit integer units stand in for the floating-point
            scale multiplies, attention, DeltaNet state update and Hadamard
            transform of the runtime. Whether integer arithmetic keeps the
            model&apos;s output was not tested.
          </li>
          <li>
            The HBM3E energy borrows the HBM2 figure of {D.hbmPj} pJ per bit.
          </li>
          <li>
            The activations come from one prompt on a CPU build of the runtime,
            and {D.fTensors} matrices drive the lanes.
          </li>
          <li>
            The budget leaves out the DeltaNet block in fixed point, the vision
            tower, prefill, links between dies, control, the clock tree outside
            the measured blocks, I/O including the HBM interfaces, test logic,
            the reduction of group sums across a row, normalization, softmax,
            SiLU, RoPE and the other elementwise work, the convolution state and
            the embedding read, SRAM leakage and periphery, leakage of the idle
            multipliers and Hadamard unit, and the draft head.
          </li>
          <li>Nothing was fabricated, and nothing was measured on hardware.</li>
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
