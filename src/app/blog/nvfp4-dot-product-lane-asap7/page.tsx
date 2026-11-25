import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { D } from "./data";
import { LaneDiagram, PlacementMap, STAGES, STAGE_COLOR } from "./figures";
import "../post.css";
import "../note.css";

/* A technical note. Every number comes from ./data.ts (scripts/export_inkling_note.py reads the
   result files of Aercrist/inkling2-core-study); docs/studies/inkling-note-factsheet.md has one
   row per number with its source. The flip-flop map comes from ./placement.ts
   (scripts/layout_figure.py reads the routed DEF). Preview: not indexed, not listed. */

const STUDY = "https://github.com/Aercrist/inkling2-core-study";
const TITLE = "An NVFP4 dot-product block on ASAP7: area, clock and energy";
const DESCRIPTION = `The inner loop of Inkling 2 Small's expert layers as one hardware block, placed and routed on the open ASAP7 kit: ${D.cellArea} µm², ${D.clockPs} ps, ${D.energyBlock} pJ per 16-value block. What was measured and what was not.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
};

const CHECK = [
  { machine: "NVIDIA H200, one GPU", by: "NVIDIA, NIM benchmark", pub: D.pubH200, mod: D.modH200, err: D.errH200 },
  { machine: "Cerebras WSE-3", by: "Artificial Analysis", pub: D.pubCerebras, mod: D.modCerebras, err: D.errCerebras },
  { machine: "Groq LPU", by: "Artificial Analysis", pub: D.pubGroq, mod: D.modGroq, err: D.errGroq },
  { machine: "Taalas HC1", by: "the vendor", pub: D.pubHc1, mod: D.modHc1, err: D.errHc1 },
];

export default function Page() {
  return (
    <article className="note">
      <div className="note__col">
        <Link href="/blog" className="note__home">
          Aercrist · Blog
        </Link>
        <p className="note__meta">
          Technical note · <time dateTime="2026-11-25">25 November 2026</time>
        </p>
        <h1>{TITLE}</h1>

        <p>
          Inkling 2 Small is a {D.paramsBillion}-billion-parameter mixture-of-experts model, and {D.nvfp4ParamPct}%
          of its parameters are stored as NVFP4: {D.codeBits}-bit floating-point codes in blocks of {D.blockValues},
          each block with one {D.scaleBits}-bit scale. In {D.nvLayers} of its {D.layers} layers the activations going
          into the expert projections are quantized to the same format, so the inner loop of the model is a dot
          product between two block-scaled {D.codeBits}-bit vectors. We wrote that loop as a hardware block, checked
          it bit for bit against a software reference, and placed and routed it on ASAP7, the open predictive 7 nm
          kit, to see what one block costs in area, clock period and energy.
        </p>
        <p>
          The block takes one {D.blockValues}-value block of weights and one of activations on every clock and adds
          their scaled dot product to a binary32 accumulator. After routing it closes timing at {D.clockPs} ps (
          {D.clockMhz} MHz) at the typical corner ({D.volt} V, {D.temp} °C) in {D.cellArea} µm² of standard cells. On
          a real weight row of the model it uses {D.energyBlock} pJ per block, or {D.energyMacFj} fJ per
          multiply-accumulate. The clock is set by the floating-point addition in the accumulator loop. A version
          with the weights of one row hard-wired came out {D.fixedAreaX} times the area at the same throughput, and
          not smaller as one might expect; the section on fixed weights explains why, and shows the case where fixing
          the weights does help.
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
              />
            </div>
            <div className="note__frame">
              <PlacementMap />
            </div>
          </div>
          <ul className="note__legend" aria-label="Pipeline stages">
            {STAGES.map((s, i) => (
              <li key={s.id}>
                <span className="note__swatch" style={{ background: STAGE_COLOR[i] }} aria-hidden />
                <b>{s.id}</b> {s.work}, {s.flops}
              </li>
            ))}
          </ul>
          <figcaption>
            <b>Figure 1.</b> Left: the routed block, {D.dieSide} µm on a side, with every routing layer drawn. The
            horizontal bands are the M6 power straps, the thin vertical lines are the M5 straps, and the triangles on
            the edge are pins. Right: the same die showing only its {D.flops} flip-flops, coloured by pipeline stage
            (hover for the register name). The placer put most of the {D.s0Flops} input registers along the left
            edge beside the input pins, stages S1 to S3 across the lower half from left to right, and the
            accumulator S4 at the right edge by the output pins. A and B are the two ends of the critical path.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <p>
          An earlier post about this study led with the speed and cost of a whole machine built from this block.
          Those figures came from a simulator and we no longer stand behind them, for reasons given near the end.
          This note keeps to what was built and measured: one block, on a predictive kit, with its limits listed.
        </p>

        <h2>The arithmetic</h2>
        <p>
          An NVFP4 value is a {D.codeBits}-bit code: a sign and one of eight magnitudes, {D.magnitudes}. Sixteen
          values share a block scale, an {D.scaleBits}-bit float in the E4M3 format, which has four exponent bits,
          three mantissa bits and no infinity. A weight row of the first expert projection is {D.rowBlocks} such
          blocks, one for every {D.blockValues} of the {D.hidden} hidden values, and the activations arrive in the
          same form.
        </p>
        <p>
          Doubling a value makes it an integer between −{D.qMax} and {D.qMax}, so the {D.blockValues} products of a
          block sum to an exact integer D of magnitude at most {D.dMax}, which needs {D.dBits} bits with its sign.
          Multiplying |D| by the two {D.mantBits}-bit scale mantissas gives a block term of at most {D.pBits} bits,
          and its exponent is the sum of the two scale exponents. The term is still exact and it fits the{" "}
          {D.sigBits}-bit significand of a binary32 number, so the only rounding in the whole dot product happens
          when a term is added to the running sum. The block does that addition as IEEE 754 defines it, round to
          nearest with ties to even, once per block and in block order. In C it is the loop{" "}
          <code>acc += (float)D[b] * sw[b] * sx[b]</code> with nothing fused or reordered.
        </p>
        <p>
          The model&apos;s files define the formats; the order and precision of the accumulation are our choice. GPU
          kernels also accumulate in FP32, in an order they choose, so a binary32 accumulate makes the output of the
          block directly comparable with software. Its price is a floating-point adder inside a loop, and that sets
          the clock.
        </p>

        <h2>The pipeline</h2>
        <p>
          The block has five register stages and accepts a block on every clock, with no back-pressure (Figure 2).
          S0 registers the two {D.codeWord}-bit code words and the two scale bytes. S1 forms the {D.blockValues}{" "}
          products, sums them in a signed adder tree and multiplies the two scale mantissas. S2 multiplies the
          magnitude of the sum by that mantissa product. S3 counts leading zeros and shifts, so that S4 receives a
          normalised operand, and S4 is the accumulator: compare and swap, alignment shift with a sticky bit, a{" "}
          {D.addBits}-bit add or subtract, a second normalisation and the rounding.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <figure>
          <div className="note__frame note__scroll" tabIndex={0}>
            <LaneDiagram />
          </div>
          <figcaption>
            <b>Figure 2.</b> The five stages, each with the registers it ends in. The widths are those of the
            generated RTL. The flip-flop counts are from the routed netlist and add up to {D.flops}.
          </figcaption>
        </figure>
      </div>

      <div className="note__col">
        <p>
          Each sum must be rounded before the next term is added, so S4 is a recurrence and has to finish within one
          clock. The four stages in front of it are feed-forward and could be pipelined further, which would not
          help while S4 is the slowest stage. A row of {D.rowBlocks} blocks takes {D.rowBlocks} clocks, and its
          result appears {D.latency} clocks after its last block.
        </p>

        <h2>Checks</h2>
        <p>
          The RTL is produced by a generator script that derives every width from the block size. It was simulated
          in Verilator against a NumPy reference on {D.vectors} rows without a mismatch. The rows are real weight
          rows of the model against token rows, random codes and scales, and directed cases for NaN scales,
          cancellation, saturation and the rounding corners of the adder. A second simulator, Icarus Verilog,
          repeated only {D.icarusVectors} of them. After place and route, all {D.routedDesigns} routed netlists of
          the study were simulated again at gate level on the rows used for power, and each gave the same bits as
          the reference.
        </p>
        <p>
          The reference was in turn compared with <code>torch.nn.functional.linear</code> on one whole expert
          projection of the model, {D.hidden} by {D.hidden} weights against {D.torchTokens} token rows. All{" "}
          {D.torchOutputs} outputs were bit-identical. The reason is that with the scales this checkpoint uses,
          every term is a multiple of a small power of two and the partial sums stayed below 2
          <sup>{D.exactBound}</sup> of that unit, so no addition rounded and the order of the additions could not
          matter. With random codes and scales the additions do round, and then only {D.torchRandomPct}% of the
          outputs match bit for bit, since PyTorch adds {D.hidden} products in whatever order its BLAS kernel picks
          while the block adds {D.rowBlocks} exact terms in block order.
        </p>
        <p>
          Two caveats apply to all of this. The token rows are not activations of the running model, which would
          need all {D.fileGb} GB of it loaded. They are real token-embedding rows, normalised and scaled by the real
          normalisation weights of layer 0, then quantized by our own quantizer, which gave the same codes and
          scales as the one in TokenSpeed, an open serving engine for this model, on every row we compared. The
          byte layout of the weight files was also settled from the data as well as from that engine&apos;s source:
          with the low nibble first, the per-column RMS of the decoded weights correlates with the
          normalisation weights of the layer at r = {D.nibbleR} over {D.hidden} columns, and with the nibbles
          swapped the correlation is {D.nibbleRSwapped}.
        </p>

        <h2>Place and route</h2>
        <p>
          The flow is OpenROAD-flow-scripts on ASAP7 with the RVT cells at the typical corner: Yosys and ABC
          synthesis with the hierarchy flattened, placement at a target utilization of {D.utilTarget}%, clock-tree
          synthesis, global and detailed routing, parasitic extraction, and a final timing run in OpenSTA with
          propagated clocks. Inputs and outputs are given {D.ioPct}% of the clock period as external delay. The
          default corner of the flow for this kit is the fast one, and we changed it to typical.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 1. The routed block
              <small>
                ASAP7, RVT cells, typical corner, {D.volt} V, {D.temp} °C
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col" className="num">
                  Value
                </th>
                <th scope="col">Condition</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Clock period</th>
                <td className="num">{D.clockPs} ps</td>
                <td>
                  {D.clockMhz} MHz; setup slack {D.setupSlack} ps, hold slack {D.holdSlack} ps after routing
                </td>
              </tr>
              <tr>
                <th scope="row">Cell area</th>
                <td className="num">{D.cellArea} µm²</td>
                <td>
                  {D.cells} cells, {D.flops} flip-flops; fill and tap cells not counted
                </td>
              </tr>
              <tr>
                <th scope="row">Core area</th>
                <td className="num">{D.coreArea} µm²</td>
                <td>
                  {D.utilPct}% utilization after routing ({D.utilTarget}% target)
                </td>
              </tr>
              <tr>
                <th scope="row">Area per lane</th>
                <td className="num">{D.areaLane} µm²</td>
                <td>cell area divided by {D.blockValues} multiply-accumulate lanes</td>
              </tr>
              <tr>
                <th scope="row">Dynamic power</th>
                <td className="num">{D.powerDyn} mW</td>
                <td>
                  internal {D.powerInternal} mW, switching {D.powerSwitching} mW; a real weight row, a block on every
                  clock; zero-delay activity
                </td>
              </tr>
              <tr>
                <th scope="row">Leakage</th>
                <td className="num">{D.powerLeak} µW</td>
                <td>library value at this corner</td>
              </tr>
              <tr>
                <th scope="row">Energy per block</th>
                <td className="num">{D.energyBlock} pJ</td>
                <td>{D.energyMacFj} fJ per multiply-accumulate</td>
              </tr>
              <tr>
                <th scope="row">Idle power</th>
                <td className="num">{D.idlePower} mW</td>
                <td>valid low, data pins at zero; the block has no clock gating</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          The block closes at {D.clockPs} ps with {D.setupSlack} ps of setup slack. At {D.failPs} ps it fails by{" "}
          {D.failSlack} ps, in a run that ends with {D.failAreaExtra} µm² more cells, so on this kit the limit lies
          between the two; we did not search more finely. In both runs the critical path starts at the flag that
          marks the first block of a row and ends at the overflow flag, and in between it goes through the compare,
          the alignment shift, the adder, the normalisation and the rounding of S4. That is the loop-carried binary32
          addition.
        </p>
        <p>
          Combinational cells make up {D.areaCombPct}% of the cell area and flip-flops {D.areaFlopsPct}%. The tools
          inserted {D.repairBuffers} buffers to repair timing, which is {D.areaRepairPct}% of the area, and the clock
          tree takes {D.areaClockPct}%.
        </p>

        <h2>Power</h2>
        <p>
          Power is the <code>report_power</code> of OpenSTA on the routed netlist with the extracted parasitics,
          using a VCD from a gate-level simulation of real work: one weight row of the model against{" "}
          {D.powerTokens} token rows, with a block on every clock. Under those conditions the dynamic power of the
          block is {D.powerDyn} mW, of which {D.powerComb} mW is in combinational cells, {D.powerSeq} mW in
          flip-flops and {D.powerClock} mW in the clock tree. Leakage is {D.powerLeak} µW at this corner. That comes
          to {D.energyBlock} pJ per block, or {D.energyMacFj} fJ per multiply-accumulate.
        </p>
        <p>
          Two things qualify these figures. The gate-level simulation is zero-delay, so every net toggles at most
          once per clock and glitches are not counted; adder trees and multipliers do glitch, and the combinational
          share will be higher in silicon. We tried an SDF-annotated simulation to capture them, but it did not stay
          bit-exact in Icarus, and we would not report power from a simulation whose outputs we could not check. The
          second point is that the block has no clock gating. With its valid input low and the data pins held at
          zero it still draws {D.idlePower} mW, {D.idlePct}% of its active power, almost all of it in the flip-flops
          ({D.idleSeq} mW) and the clock tree ({D.idleClock} mW).
        </p>

        <h2>Fixed weights</h2>
        <p>
          Hard-wiring the weights is the obvious way to try to shrink a block like this, so the generator has a
          second mode in which the weights of one row are constants. We placed and routed it for {D.fixedRows} real
          rows of the model at the same clock and the same one block per clock. The fixed block needs {D.fixedArea}{" "}
          µm² ({D.fixedAreaLow} to {D.fixedAreaHigh} across the rows) where the reloadable block needs{" "}
          {D.cellArea} µm², and {D.fixedEnergy} pJ per block where the reloadable block uses {D.relEnergySame} pJ on
          the same rows. That is {D.fixedAreaX} times the area and {D.fixedEnergyX} times the energy.
        </p>
        <p>
          The reason is that at one block per clock each of the {D.blockValues} lanes meets {D.rowBlocks} different
          weights in turn. The constants are therefore a table of {D.rowBlocks} entries of {D.tableBits} bits,
          addressed by a block counter, and the multipliers behind the table cannot fold, because their weight input
          still changes on every clock. Synthesis builds exactly that, a table in logic with registered outputs in
          front of the same datapath. The comparison is also lopsided: the fixed block contains its {D.rowWeights}{" "}
          weights, while the reloadable block contains none and takes them from a memory that is not in these
          numbers.
        </p>
        <p>
          Constants fold only when a lane always sees the same weight. We built that case too, as a {D.rowBlocks}
          -block row whose {D.blockValues} weights repeat in every block, and there the fixed block is {D.oneArea}{" "}
          µm², {D.oneAreaSavePct}% smaller than the reloadable block, and uses {D.oneEnergySavePct}% less energy for
          the same work. The multipliers turn into wiring and the weight registers go away ({D.oneFlops} flip-flops
          against {D.flops}), but the adder tree, the scale multiplier, the normaliser and the accumulator are
          unchanged, and they bound the gain. Between the two cases, each additional hard-wired weight costs{" "}
          {D.perWeight} µm² of cells.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 2. Fixed weights against reloadable
              <small>
                each design placed and routed at {D.clockPs} ps, one block per clock
              </small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Design</th>
                <th scope="col" className="num">
                  Weights a lane meets
                </th>
                <th scope="col" className="num">
                  Cell area, µm²
                </th>
                <th scope="col" className="num">
                  Flip-flops
                </th>
                <th scope="col" className="num">
                  Energy per block, pJ
                </th>
                <th scope="col">Against reloadable, same work</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Reloadable</th>
                <td className="num">any</td>
                <td className="num">{D.cellArea}</td>
                <td className="num">{D.flops}</td>
                <td className="num">{D.relEnergySame}</td>
                <td>the reference; holds no weights</td>
              </tr>
              <tr>
                <th scope="row">Fixed, a real row (median of {D.fixedRows})</th>
                <td className="num">{D.rowBlocks}</td>
                <td className="num">{D.fixedArea}</td>
                <td className="num">{D.fixedFlops}</td>
                <td className="num">{D.fixedEnergy}</td>
                <td>
                  {D.fixedAreaX} times the area, {D.fixedEnergyX} times the energy
                </td>
              </tr>
              <tr>
                <th scope="row">Fixed, one block repeated (median of {D.oneDesigns})</th>
                <td className="num">1</td>
                <td className="num">{D.oneArea}</td>
                <td className="num">{D.oneFlops}</td>
                <td className="num">{D.oneEnergy}</td>
                <td>
                  {D.oneAreaSavePct}% less area, {D.oneEnergySavePct}% less energy (reloadable on this work:{" "}
                  {D.oneRelEnergy} pJ)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          One result had to be thrown away. The first fixed blocks we built were rows only one block long, and they
          came out near {D.trapArea} µm², which made the reloadable block look {D.trapAreaX} times larger. In a
          one-block row, however, the accumulator only ever adds to zero, and synthesis had removed the binary32
          adder from the fixed block altogether. The saving was the missing adder and had nothing to do with the
          weights, so those {D.trapDesigns} designs are kept in the result file and used nowhere.
        </p>

        <h2>From one block to a token</h2>
        <p>
          The block is enough to work out what the NVFP4 arithmetic of the model costs, provided nothing but the
          block is counted. A decoded token needs {D.macsToken} billion weight multiply-accumulates, and{" "}
          {D.nvMacsToken} billion of them ({D.nvMacsPct}%) are NVFP4 against NVFP4: {D.topK} experts in each of{" "}
          {D.nvLayers} layers. That is {D.blocksToken} million blocks, so a single block working without a pause
          would spend {D.laneSeconds} s and {D.energyToken} mJ on one token. At {D.kTok} tokens per second, taken
          here as a convenient unit and not as a design point, the NVFP4 work would keep {D.kBlocks} blocks busy,
          which is {D.kAreaMm2} mm² of cells and {D.kPowerW} W.
        </p>
        <p>
          The same token, decoded on its own, reads {D.bytesToken} GB of weights. At {D.kTok} tokens per second
          that is {D.kTraffic} TB/s of weight traffic, {D.kTrafficX} times the {D.h200Bw} TB/s memory bandwidth of
          an H200, feeding NVFP4 arithmetic that fits in {D.kAreaMm2} mm². The cost of running this model therefore
          lies in holding and moving its weights, and the lanes are a small part of it. The MXFP8 and BF16 parts of
          the model need lanes of their own, which we did not build.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 3. One token, counted in blocks
              <small>arithmetic on Table 1 and on the tensor headers of the checkpoint</small>
            </caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col" className="num">
                  Value
                </th>
                <th scope="col">How</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Weight multiply-accumulates per token</th>
                <td className="num">{D.macsToken} billion</td>
                <td>counted from the checkpoint, one request</td>
              </tr>
              <tr>
                <th scope="row">of which NVFP4 against NVFP4</th>
                <td className="num">{D.nvMacsToken} billion</td>
                <td>
                  {D.topK} experts in each of {D.nvLayers} layers; {D.nvMacsPct}% of the total
                </td>
              </tr>
              <tr>
                <th scope="row">Blocks per token</th>
                <td className="num">{D.blocksToken} million</td>
                <td>divided by {D.blockValues}</td>
              </tr>
              <tr>
                <th scope="row">Time of one block per token</th>
                <td className="num">{D.laneSeconds} s</td>
                <td>blocks times {D.clockPs} ps</td>
              </tr>
              <tr>
                <th scope="row">Energy per token in such blocks</th>
                <td className="num">{D.energyToken} mJ</td>
                <td>blocks times {D.energyBlock} pJ; the block only</td>
              </tr>
              <tr>
                <th scope="row">At {D.kTok} tokens per second</th>
                <td className="num">
                  {D.kBlocks} blocks, {D.kAreaMm2} mm², {D.kPowerW} W
                </td>
                <td>cell area; no memory, wiring or control</td>
              </tr>
              <tr>
                <th scope="row">Weight bytes read per token</th>
                <td className="num">{D.bytesToken} GB</td>
                <td>
                  counted, one request; {D.kTraffic} TB/s at {D.kTok} tokens per second
                </td>
              </tr>
              <tr>
                <th scope="row">All weights in SRAM</th>
                <td className="num">{D.storageMm2} mm²</td>
                <td>
                  {D.fileGb} GB at an assumed {D.sramDensity} mm² per MiB; {D.storageDies} dies of {D.dieMm2} mm²
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <p>
          The study went on to model a machine that avoids moving the weights by keeping all of them in SRAM on the
          dies, with a multiplier lane at the foot of every {D.bankRows}-row bank. The arithmetic of that choice is
          short. At {D.sramDensity} mm² per MiB, the allowance the study made for SRAM with error correction,
          routing and power grid, {D.fileGb} GB of weights occupy {D.storageMm2} mm². That is {D.storageDies} dies
          of {D.dieMm2} mm², or the gross area of {D.storageWafers} wafers of {D.waferMm} mm, before any logic. With{" "}
          {D.lanesBillion} billion lanes, attention, links and control, the modelled machine came to {D.dies} dies.
          That count is soft, since {D.unbuiltLanePct}% of its lane area belongs to MXFP8 and BF16 lanes whose size
          was assumed, but the storage alone already rules it out as something to build for one model, and we report
          it as a negative result.
        </p>

        <h2>What we withdrew</h2>
        <p>
          The <Link href="/blog/inkling-2-small-on-purpose-built-silicon">earlier post</Link> said that this machine
          would be {D.oldSpeedLow} to {D.oldSpeedHigh} times as fast for one user as a GPU system and give about{" "}
          {D.oldTpj} times the tokens per joule. Both figures came from a simulator, and two facts about it make
          them unfit to publish. Its time per weight operation was not derived from the block described here; it was
          taken whole from the published speed of a wafer-scale machine on another model ({D.borrowedUs} µs per
          operation). And when we ran the same simulator on Llama 3.1 8B for {D.calN} machines whose speeds are
          published, it missed every one of them by more than {D.calTol}% (Table 4). We do not think a model with
          that record should rank a machine that does not exist, so the ratios are withdrawn.
        </p>
      </div>

      <div className="note__col note__col--wide">
        <div className="post-table-wrap" tabIndex={0}>
          <table className="post-table">
            <caption>
              Table 4. The simulator against published speeds
              <small>Llama 3.1 8B, tokens per second for one request</small>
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
                  <td className="num">{r.mod}</td>
                  <td className="num">{r.err}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="note__col">
        <h2>Limits</h2>
        <ul>
          <li>
            ASAP7 is a predictive academic kit. Its numbers are useful relative to one another and are not
            predictions for a foundry process. We ran one corner and one placement seed per design, with no
            multi-corner sign-off and no IR-drop or electromigration analysis.
          </li>
          <li>
            Power leaves out glitches, and the token rows are realistic without being taken from a forward pass of
            the model.
          </li>
          <li>
            The clock is bracketed between {D.failPs} and {D.clockPs} ps, not searched.
          </li>
          <li>
            The accumulator was not optimised. It is a single-path adder with no leading-zero anticipation, and a
            better adder would shorten the loop. So would a different definition of the sum: block terms are
            multiples of 2<sup>{D.termExpLow}</sup> and smaller than 2<sup>{D.termBoundExp}</sup>, so a {D.fixedPointBits}-bit
            fixed-point accumulator would hold every partial sum of a {D.rowBlocks}-block row exactly and leave one
            rounding for the end of the row. It gives the same bits whenever no intermediate addition rounds, which
            was the case on the one real expert we checked, but in general it is a different function and we did not
            build it.
          </li>
          <li>
            The fixed-weight block is one micro-architecture, a table in front of a shared datapath. A mask ROM, or
            a layout that gives every weight its own lane, is a different design, and the repeated-block case is the
            nearest thing to the second that we measured.
          </li>
          <li>
            Only the NVFP4 lane exists. The MXFP8 and BF16 arithmetic of the model, its attention and its memory
            were not built.
          </li>
          <li>
            One expert of the model was downloaded whole (layer 0, expert 0), with {D.sampleRows}-row samples from{" "}
            {D.sampleExperts} others, and the spread over fixed rows is a spread over rows of that one expert.
          </li>
        </ul>

        <h2>Reproducing it</h2>
        <p>
          Everything is in the <a href={STUDY}>repository of the study</a> at commit <code>{D.commit}</code>.
          Running <code>python rtl/nvfp4/run_all.py</code> regenerates the RTL, runs the checks and the place and
          route (it needs Docker and the <code>openroad/orfs</code> image) and writes{" "}
          <code>results/silicon.json</code>. The file <code>rtl/nvfp4/REPORT.md</code> has every design, the
          constraint file and the tool versions. We reran the reloadable block on 25 November 2026 to draw Figure 1
          and got the committed result again, with the same {D.picSlack} ps of slack and the same {D.cells} cells.
        </p>

        <div className="note__foot">
          <p>
            How this was made: the RTL, the checks, the flow scripts and this text were produced with AI coding
            agents under human direction. Every number on this page is generated from the result files of the study
            at the commit above.
          </p>
        </div>
      </div>
    </article>
  );
}
