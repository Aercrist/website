import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { D, priceRows } from "./data";
import { BatchTrendChart, CostRatioBands, EnergyRatioBands } from "./figures";
import "../post.css";
import "../note.css";

/* A study of a paper design. No other study on the site sets a robots policy, so this page
   carries noindex on its own until launch. */

const URL = "https://aercrist.com/model-on-chip/studies/llama-3-1-8b-fixed-logic-vs-h200";
const PUBLISHED = "2026-12-04";
const TITLE = "A chip with Llama 3.1 8B built in: about 24x less energy per token than an H200 (modelled)";
const SUBTITLE = "Modelled, not measured. The 24x figure is corrected against the Taalas HC1. Uncorrected, the model says 94x.";
const DESCRIPTION = `A paper design of a chip with Llama 3.1 8B fixed as logic uses about ${D.energyCorrectedRound} less energy per token than one Nvidia H200 (P10 to P90 ${D.energyCorrectedRoundBand}), after a ${D.correction}× correction against the Taalas HC1. Uncorrected, the median is ${D.energyRaw}. Modelled, not measured.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  robots: { index: false, follow: false },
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
  author: { "@type": "Person", name: "Ben Blaine", url: "https://aercrist.com/about" },
  publisher: {
    "@type": "Organization",
    name: "Aercrist",
    url: "https://aercrist.com",
    logo: { "@type": "ImageObject", url: "https://aercrist.com/press/logos/aercrist-lockup-black.png" },
  },
};

function U({ children }: { children: string }) {
  return <span style={{ textTransform: "none" }}>{children}</span>;
}

export default function Page() {
  return (
    <PageFrame tone="paper">
      <article className="note">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <div className="note__col">
          <Link href="/model-on-chip/studies" className="note__home">
            Aercrist · Studies
          </Link>
          <p className="note__meta">
            <time dateTime={PUBLISHED}>4 December 2026</time> · Ben Blaine
          </p>
          <h1>{TITLE}</h1>
          <p className="note__sub">{SUBTITLE}</p>
          <p className="note__made">
            <b>Modelled, not measured.</b> Every ratio on this page is a GPU divided by a paper design
            of a chip. Above 1x, the chip uses less energy, or costs less, per token. Nothing was
            fabricated. The bands are Monte Carlo draws, not guarantees.
          </p>
          <nav className="note__jump" aria-label="On this page">
            On this page: <a href="#result">The 24x figure</a> · <a href="#method">How it was chosen</a> ·{" "}
            <a href="#references">H200 and MI300X</a> · <a href="#batch">Batch size</a> ·{" "}
            <a href="#replay">Replay</a> · <a href="#not">What this is not</a>
          </nav>

          <h2 id="result">About 24x, after one correction</h2>
          <p>
            The design a pre-registered rule picked uses about <b>{D.energyCorrectedRound} less energy per
            token</b> than one Nvidia H200. That is the figure we lead with. The Monte Carlo median is{" "}
            {D.energyCorrected}, and the band from the 10th to the 90th percentile is {D.energyCorrectedBand}.
            Rounded the way the public note rounds it, the band is {D.energyCorrectedRoundBand}.
          </p>
          <p>
            Uncorrected, the same model says <b>{D.energyRaw}</b>, with a 10th to 90th percentile of{" "}
            {D.energyRawBand} and a 5th to 95th of {D.energyRawTail}. Rounded, that is {D.energyRawRound}, and{" "}
            {D.energyRawRoundBand}.
          </p>
          <p>
            The correction is an assumption, not a measurement of this design. At the Taalas HC1&apos;s own
            node and conditions, our model gives {D.correction} times less energy per token than the
            HC1&apos;s published card power and an independently measured speed imply. The HC1 is the one
            shipped chip of this kind. We assume our design is off by the same factor, so we multiply the
            design&apos;s energy by {D.correction}. {D.energyRaw} divided by that factor is {D.energyCorrected}.
            We lead with the corrected number, and we keep the uncorrected number beside it.
          </p>
          <p>
            On cost, at the default inputs, the median is {D.cost} and the 10th to 90th percentile is{" "}
            {D.costBand}. The chip is cheaper per token in {D.costCheaper} of the draws. At the default{" "}
            {D.nre} of non-recurring engineering, the GPU stays cheaper per token below about {D.breakeven}{" "}
            systems.
          </p>
        </div>

        <div className="note__col note__col--wide">
          <figure className="note__table">
            <figcaption id="table-headline" className="note__tcap">
              <b>Table 1. One H200 divided by the chip</b>{" "}
              <small>modelled, not measured; above 1x the chip uses less</small>
            </figcaption>
            <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-headline">
              <table className="post-table" aria-labelledby="table-headline">
                <thead>
                  <tr>
                    <th scope="col">H200 / chip design</th>
                    <th scope="col" className="num">
                      Median
                    </th>
                    <th scope="col" className="num">
                      P10 to P90
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Energy per token, corrected against the Taalas HC1</th>
                    <td className="num">{D.energyCorrectedRound}</td>
                    <td className="num">{D.energyCorrectedRoundBand}</td>
                  </tr>
                  <tr>
                    <th scope="row">Energy per token, uncorrected</th>
                    <td className="num">{D.energyRawRound}</td>
                    <td className="num">{D.energyRawRoundBand}</td>
                  </tr>
                  <tr>
                    <th scope="row">Cost per million tokens, at the default costs</th>
                    <td className="num">{D.cost}</td>
                    <td className="num">{D.costBand}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </figure>
          <p className="note__tablenote">
            The energy rows are the public note&apos;s rounding. The draws themselves land at{" "}
            {D.energyCorrected} ({D.energyCorrectedBand}) and {D.energyRaw} ({D.energyRawBand}). The
            uncorrected energy row also has a 5th to 95th percentile of {D.energyRawTail}. The corrected
            row has no 5th to 95th percentile reported.
          </p>
        </div>

        <div className="note__col">
          <h2 id="method">A rule committed before the scoring</h2>
          <p>
            The chip is Llama 3.1 8B with its weights fixed as logic, in NVFP4, on N3E, a 3 nm-class
            process. It takes one request at a time, with 8K of context. In the design space its name is{" "}
            <code style={{ overflowWrap: "anywhere" }}>{D.designId}</code>.
          </p>
          <p>
            The selection rule was pre-registered. We committed it before any design was scored, and a
            test checks its sha256, so a later edit of the rule fails the test. The rule picked this
            design from {D.designPoints} design points. It picked the same design when the reference GPU
            was one AMD Instinct MI300X.
          </p>
          <p>
            Two post-hoc amendments are disclosed. The log gives each one a date, a reason, and what had
            already been seen. Amendment 1 adds two costs the model had left out. Those costs only make
            our designs look worse. Amendment 2 was written after the MI300X results had been seen. It
            adds this H200 reference next to the pre-registered run. The MI300X reference, and the
            results against it, stay as they were.
          </p>
          <p>
            The reference we lead with is one Nvidia H200 SXM. Its weights are 4-bit and its arithmetic
            is 16-bit (bf16), at batch 1 and 8K of context, decode only. Speed is the scorer&apos;s
            best-engine baseline, {D.layerUs} µs per layer. Power is counted at the accelerator on both
            sides. The H200&apos;s price is {D.h200Price}, and that price is sourced. The MI300X price in
            the pre-registered run is {D.miPrice}, and that figure is an assumption with no source. The
            two cost columns are not like for like.
          </p>
          <p>
            The closest calibration measurement is {D.closestName}: Llama 3.1 8B on one H200 at FP8, with
            NVIDIA NIM 1.8.0, at batch 1. Leave one out, the scorer&apos;s error there is {D.closestError}.
            At those conditions the best-engine baseline predicts {D.bestEngine} the published speed, so
            the baseline is generous to the H200. The typical-engine fit misses the same measurement by{" "}
            {D.closestError}. With the typical engine, the central energy ratio would be {D.typicalCentral},
            not {D.bestCentral}. That central ratio is a different reported figure from the Monte Carlo
            median of {D.energyRaw}.
          </p>
          <p>
            No H200 point in the calibration gate measures the reference&apos;s format. The reference runs
            4-bit weights with 16-bit arithmetic. The H200&apos;s only 4-bit gate point is Llama 3.1 405B
            in INT4 AWQ, on two H200s, end to end, and it is the worst of the nine, at {D.int4Miss}. That
            miss is in the prefill. With the point left out, the scorer&apos;s compute efficiency falls to
            its lower bound. Without the format fix used in this comparison, the H200 would run FP8 and
            the central energy ratio would be {D.fp8Central}.
          </p>

          <h2 id="references">The energy hardly moves. The cost follows the price.</h2>
          <p>
            At batch 1 the scorer gives one H200 {D.h200VsMiEnergy} less energy per token than one
            MI300X. The uncorrected energy ratio is {D.energyRaw} against the H200 and {D.miEnergyRaw}{" "}
            against the MI300X. After the same {D.correction}× correction the two are {D.energyCorrected}{" "}
            and {D.miEnergyCorrected}. Batch 8 and batch 32 barely move either pair: {D.batch8} and{" "}
            {D.batch32} against the H200, {D.miBatch8} and {D.miBatch32} against the MI300X.
          </p>
          <p>
            The cost ratio rises from {D.miCost} against the MI300X to {D.cost} against the H200. Most of
            that rise is the price, {D.h200Price} against an assumed {D.miPrice}. Break-even at the
            default {D.nre} of non-recurring engineering is {D.breakeven} systems against the H200 and{" "}
            {D.miBreakeven} systems against the MI300X. The chip is the cheaper one per token in{" "}
            {D.costCheaper} of the H200 draws and {D.miCostCheaper} of the MI300X draws.
          </p>
        </div>

        <div className="note__col note__col--wide">
          <figure className="note__table">
            <figcaption id="table-gpus" className="note__tcap">
              <b>Table 2. The same chip design against two references</b>{" "}
              <small>H200 is amendment 2; MI300X is the pre-registered run</small>
            </figcaption>
            <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-gpus">
              <table className="post-table" aria-labelledby="table-gpus">
                <thead>
                  <tr>
                    <th scope="col" />
                    <th scope="col">H200, the headline</th>
                    <th scope="col">MI300X, pre-registered</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Reference</th>
                    <td>1 H200 SXM, 4-bit weights, batch 1</td>
                    <td>1 MI300X, 4-bit weights, batch 1</td>
                  </tr>
                  <tr>
                    <th scope="row">GPU price</th>
                    <td>{D.h200Price}, sourced</td>
                    <td>{D.miPrice}, an assumption</td>
                  </tr>
                  <tr>
                    <th scope="row">Its calibration, leave-one-out</th>
                    <td>
                      {D.h200Points} points: median {D.h200MedianError}, worst {D.h200WorstError}
                    </td>
                    <td>
                      {D.miPoints} point: {D.miError}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Design the rule picked</th>
                    <td>Llama 3.1 8B, fixed NVFP4 logic, N3E, batch 1, 8K</td>
                    <td>the same design</td>
                  </tr>
                  <tr>
                    <th scope="row">Energy per token, HC1-corrected</th>
                    <td>
                      {D.energyCorrected} ({D.energyCorrectedBand})
                    </td>
                    <td>
                      {D.miEnergyCorrected} ({D.miEnergyCorrectedBand})
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Energy per token, uncorrected</th>
                    <td>
                      {D.energyRaw} ({D.energyRawBand})
                    </td>
                    <td>
                      {D.miEnergyRaw} ({D.miEnergyRawBand})
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Cost per million tokens</th>
                    <td>
                      {D.cost} ({D.costBand})
                    </td>
                    <td>
                      {D.miCost} ({D.miCostBand})
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Break-even at {D.nre}</th>
                    <td>{D.breakeven} systems</td>
                    <td>{D.miBreakeven} systems</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </figure>
          <p className="note__tablenote">
            Bands are the 10th to the 90th percentile. The H200 baseline is generous to the GPU: at the
            closest published H200 measurement it runs at {D.bestEngine} the measured speed.
          </p>

          <figure>
            <div className="post-fig__frame">
              <EnergyRatioBands />
            </div>
            <ul className="note__legend" aria-label="How to read the bands">
              <li>
                <span className="note__swatch" style={{ background: "var(--color-accent)", borderRadius: 2 }} />
                <b>H200, corrected</b>
              </li>
              <li>
                <span className="note__swatch" style={{ background: "var(--color-muted)", borderRadius: 2 }} />
                the other rows
              </li>
              <li>dot, the median</li>
              <li>thick bar, P10 to P90</li>
              <li>thin line, P5 to P95, drawn only where it was reported</li>
            </ul>
            <figcaption>
              <b>Figure 1.</b> Energy per token, GPU divided by the chip, on a log scale. The corrected
              H200 median is {D.energyCorrected}. The uncorrected H200 median is {D.energyRaw}, and its
              thin line runs from {D.energyRawTail}. The MI300X rows use the same design and the same
              correction. Multiplying the design&apos;s energy by {D.correction} is what turns{" "}
              {D.energyRaw} into {D.energyCorrected}.
            </figcaption>
          </figure>

          <figure>
            <div className="post-fig__frame">
              <CostRatioBands />
            </div>
            <figcaption>
              <b>Figure 2.</b> Cost per million tokens, same scale rule: above 1x the chip costs less.
              The H200 band is {D.costBand} around {D.cost}. The MI300X band is {D.miCostBand} around{" "}
              {D.miCost}. The MI300X price has no source, so the two rows are not like for like. The
              H200 price, held fixed, is in Table 3.
            </figcaption>
          </figure>

          <figure className="note__table">
            <figcaption id="table-price" className="note__tcap">
              <b>Table 3. H200 price held fixed</b>{" "}
              <small>cost ratio and break-even volume; the default cost median in Table 1 is a different draw</small>
            </figcaption>
            <div className="post-table-wrap" tabIndex={0} role="region" aria-labelledby="table-price">
              <table className="post-table" aria-labelledby="table-price">
                <thead>
                  <tr>
                    <th scope="col">H200 price</th>
                    <th scope="col" className="num">
                      Cost median
                    </th>
                    <th scope="col" className="num">
                      Cost, <U>P10</U>
                    </th>
                    <th scope="col" className="num">
                      Break-even, systems
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {priceRows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row">{row[0]}</th>
                      <td className="num">{row[1]}</td>
                      <td className="num">{row[2]}</td>
                      <td className="num">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </figure>
          <p className="note__tablenote">
            At a held price of {D.h200Price} the cost median is 4.13x. The headline cost median of{" "}
            {D.cost} is the draw reported separately, not this row.
          </p>
        </div>

        <div className="note__col">
          <h2 id="batch">Batch 1 is the kind case</h2>
          <p>
            The same design family, still at 8K of context, against the H200. Uncorrected energy medians
            are {D.energyRaw} at batch 1 ({D.energyRawBand}), {D.batch8} at batch 8 ({D.batch8Band}), and{" "}
            {D.batch32} at batch 32 ({D.batch32Band}). Against the MI300X the batch 8 and batch 32 medians
            are {D.miBatch8} and {D.miBatch32}. A larger batch shares the weight reads, and the
            chip&apos;s advantage shrinks.
          </p>
        </div>

        <div className="note__col note__col--wide">
          <figure>
            <div className="post-fig__frame">
              <BatchTrendChart />
            </div>
            <figcaption>
              <b>Figure 3.</b> Uncorrected energy ratio of this design family at batch 1, 8 and 32,
              against one H200. The dot is the median and the bar is P10 to P90. Batch 1 also has a P5
              to P95 of {D.energyRawTail}, drawn as the thin line. The corrected headline, {D.energyCorrectedRound},
              applies to batch 1.
            </figcaption>
          </figure>
        </div>

        <div className="note__col">
          <h2>What else the rule passed over</h2>
          <p>
            DeepSeek-V4.1-Flash needs four H200s where it needed two MI300Xs, because an H200 has less
            memory. Its energy ratio rises from {D.deepseekEnergyFrom} against the MI300X to{" "}
            {D.deepseekEnergyTo} against the H200, and its cost ratio from {D.deepseekCostFrom} to{" "}
            {D.deepseekCostTo}. Those are two results, not a percentile band. The order of the runners-up
            is unchanged.
          </p>
          <p>
            gpt-oss-120b, with its weights in bonded DRAM, in its native format, on N3E, at batch 1 and
            8K of context, still costs more per token than its GPU. The cost ratio is {D.gptOssCost},
            which is below 1x.
          </p>
          <p>
            A matched-speed reference is now eight H200s, not eight Nvidia GB200s, because the search no
            longer includes faster GPUs. That comparison is {D.matchedEnergy} for energy and{" "}
            {D.matchedCost} for cost, against {D.gb200Energy} and {D.gb200Cost} for the GB200 set. It is
            not the headline. The headline stays one H200, at batch 1, with the correction applied.
          </p>

          <h2>Where the bands come from</h2>
          <p>
            The bands are a Monte Carlo of {D.draws} draws with seed {D.seed}. Each draw resamples the
            scorer&apos;s speed errors from a leave-one-out calibration, and draws every stated input
            range. The bands are empirical. They are not a guarantee, and they are not a confidence
            interval from a proof.
          </p>
          <p>
            The public note describes that leave-one-out test as {D.publicMeasurements} published
            measurements. The H200 summary says the registered band uses the GPU family&apos;s errors:{" "}
            {D.familyPoints} points, median error {D.familyMedianError}, worst {D.familyWorstError}. The
            H200&apos;s own gate has {D.h200Points} points, median error {D.h200MedianError}, worst{" "}
            {D.h200WorstError}. {D.h200Within15} of the nine are within 15%, and {D.h200Within35} are
            within 35%. The MI300X has {D.miPoints} gate point, at {D.miError}, the worst in the gate.
          </p>
          <p>
            Resampling only the H200&apos;s {D.h200Points} errors, instead of the family&apos;s{" "}
            {D.familyPoints}, gives an uncorrected energy median of {D.ownEnergy} ({D.ownEnergyBand}) and
            a cost median of {D.ownCost} ({D.ownCostBand}). The scorer predicts {D.ownSlow} of the nine
            H200 points too slow, with a median error of {D.ownSlowMedian}, and a faster GPU uses less
            energy per token. The registered band uses the family&apos;s errors, so the numbers we lead
            with are the higher band.
          </p>
          <p>
            The scorer&apos;s pre-registered calibration gate failed. Leave one out, the median error is{" "}
            {D.gateMedian} and the worst is {D.gateWorst}. Because of that, this page reports ratios
            only. There is no absolute speed and no absolute energy.
          </p>

          <h2 id="replay">The synthesis check, and the replay</h2>
          <p>
            This design was not placed and routed. The one open-flow check synthesises an inner-loop
            block against sky130, with Yosys and ABC. There is no layout, no signoff timing, and no DRC
            or LVS. Block energies come from earlier place-and-route studies on ASAP7, a predictive 7 nm
            kit.
          </p>
          <p>
            The run journal records every step&apos;s inputs and the hashes of its outputs. One command,{" "}
            <code>make replay-all</code>, re-runs each step in a scratch folder and checks all{" "}
            {D.replayOutputs} outputs, the tables, the selections, the bands, the figures and the
            documents, against those hashes. It takes about {D.replayMinutes} on {D.replayThreads}{" "}
            threads. <code>make all</code> regenerates every number from the committed inputs and then
            runs the tests.
          </p>
          <p>
            <a href={D.repoHref} className="link">
              {D.repoText}
            </a>
          </p>

          <hr className="note__divider" />
          <h2 id="not" className="note__part">
            What this is not
          </h2>
          <p className="note__partline">Each of these limits applies to the 24x figure. Read them all.</p>

          <h3>No silicon</h3>
          <p>
            Nothing was fabricated or measured. The chip is a paper design. <b>Modelled, not measured.</b>
          </p>

          <h3>No place-and-route, a synthesis check only</h3>
          <p>
            This design was not laid out. The open-flow check synthesises one inner-loop block against
            sky130, with Yosys and ABC. There is no layout, no signoff timing, and no DRC or LVS. Block
            energies come from earlier place-and-route studies in ASAP7, a predictive 7 nm kit.
          </p>

          <h3>Modelled energy</h3>
          <p>
            Of the design&apos;s energy, {D.logicShare} comes from gate-level simulation of those ASAP7
            layouts, {D.memoryShare} from memory traffic at energies per bit taken from the literature,
            and {D.staticShare} from assumed static power.
          </p>

          <h3>Cost dominated by the non-recurring engineering</h3>
          <p>
            The assumed {D.nre} is {D.nreShare} of the design&apos;s unit cost at {D.systemsAtNreShare}{" "}
            systems. At the default inputs the GPU is cheaper per token below about {D.breakeven}{" "}
            systems, or if the design runs below {D.speedFloor} of its modelled speed. That speed floor
            is not validated.
          </p>

          <h3>No speculative decoding on the GPU</h3>
          <p>
            GPUs often use speculative decoding at batch 1. In the scorer&apos;s own data, one published
            GPU speed is {D.specDecode} higher with it than without. Against such a GPU the ratio would
            be lower.
          </p>

          <h3>Batch 1 flatters the chip</h3>
          <p>
            The uncorrected ratio falls from {D.energyRaw} at batch 1 to {D.batch8} at batch 8 and{" "}
            {D.batch32} at batch 32. The corrected {D.energyCorrectedRound} is a batch 1 figure.
          </p>

          <h3>The H200&apos;s own errors give a lower band</h3>
          <p>
            Resampling only the H200&apos;s {D.h200Points} calibration errors, instead of the{" "}
            {D.familyPoints} of all GPUs, gives an uncorrected median of {D.ownEnergy} (P10 to P90{" "}
            {D.ownEnergyBand}) instead of {D.energyRaw} (P10 to P90 {D.energyRawBand}). The public note
            rounds that lower result to 84x, with a 10th percentile of 37x, against 94x and 52x.
          </p>

          <h3>No absolute speed or energy</h3>
          <p>
            The scorer&apos;s pre-registered calibration gate failed, with a leave-one-out median error of{" "}
            {D.gateMedian} and a worst of {D.gateWorst}, so only ratios are reported.
          </p>

          <h3>The correction is the same factor, assumed</h3>
          <p>
            The {D.correction}× factor comes from the Taalas HC1, at the HC1&apos;s node and conditions.
            We assume this design is off by that same factor. It may not be. The uncorrected median,{" "}
            {D.energyRaw}, is what the model says before that assumption.
          </p>

          <hr className="note__divider" />
          <h2>Licence and affiliation</h2>
          <p>
            The study is MIT, copyright Aercrist. The sky130 library used in the synthesis check is
            SkyWater&apos;s, under Apache 2.0. Aercrist is not affiliated with Meta, OpenAI, PrismML,
            DeepSeek, Thinking Machines Lab, AMD, Nvidia, Taalas, Cerebras, Groq or SkyWater, and none of
            them has reviewed this work.
          </p>
          <p>
            <a href={D.repoHref} className="link">
              {D.repoText}
            </a>
          </p>
        </div>
      </article>
    </PageFrame>
  );
}
