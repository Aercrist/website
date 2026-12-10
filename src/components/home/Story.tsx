import Link from "next/link";
import type { ReactNode } from "react";
import { ChipPlate } from "./ChipPlate";
import { DesignSpace } from "./DesignSpace";

/* The landing story: what Aercrist does and how to work with us, as one long read in the home column.
   Every figure here comes from an open study on the blog; change a number there and change it here.
   The design space (./DesignSpace.tsx) is the one drawing with no numbers behind it; it is also the landing page's centrepiece. */

const DSV41 = "/model-on-chip/studies/deepseek-v41-flash-decode-silicon";
const INKLING = "/model-on-chip/studies/inkling-2-small-inner-loop-silicon";
const BONSAI = "/model-on-chip/studies/ternary-bonsai-27b-silicon";

export function StoryIntro() {
  return (
    <div className="story story--intro">
      <h1 className="story__title">We build AI models into silicon: custom cores designed around the models you ship.</h1>
      <p>
        We partner with organizations on ASIC-based acceleration for their AI, taking custom silicon from
        architecture to tape-out. We co-design the
        compute, the memory hierarchy, the dataflow and the software stack around your own model architectures, so
        your models run faster, on less power and at a lower cost per token than they ever will on a general-purpose
        GPU.
      </p>
      <p>
        This month we published three open hardware studies. For{" "}
        <Link href={BONSAI} className="link">
          PrismML&apos;s Ternary Bonsai 2.5 27B
        </Link>{" "}
        we laid out the ternary arithmetic and added up a whole chip: with the weights in on-chip SRAM, a token
        costs about <b>11x less energy</b> than streaming them from HBM. For{" "}
        <Link href={INKLING} className="link">
          Thinking Machines&apos; Inkling 2 Small
        </Link>{" "}
        we built the inner loop as a hardware block and laid it out: summing exactly cut its clock period by{" "}
        <b>29%</b>. A decode chip for{" "}
        <Link href={DSV41} className="link">
          DeepSeek-V4.1-Flash
        </Link>{" "}
        doubles its speed on <b>44% less power</b> than four GB300s.
      </p>
      <p>
        We work with enterprises deploying custom inference, training and edge architectures, from single cores to
        full systems-on-chip, and with their internal AI labs. Our core designers have taped out chips that run
        state-space models, hybrid transformers and customized LLMs. Every engagement starts with a proof-of-concept
        study on your own model.
      </p>
    </div>
  );
}

const SCALES = [
  {
    tag: "Edge, appliance and compact enterprise cores",
    title: "One die, one model, taped out in as little as four months.",
    points: [
      "Single-die inference cores and SoCs for on-device, robotics and appliance products: state-space models, small hybrids, ternary and low-bit quantized networks.",
      "Power-capped enterprise racks: a compact accelerator card that holds the whole model in on-chip SRAM, sized to the watts you have.",
      "Weights stay reloadable, so a fine-tune or a new checkpoint is a load, not a tape-out.",
      "A compressed program, with a larger team working in parallel, reaches tape-out in as little as four months. The standard path below runs 12 to 24 months.",
    ],
    path: ["Paid PoC · months 1–3", "FPGA or core prototype · months 4–12", "TSMC tape-out · months 12–24"],
  },
  {
    tag: "Rack-scale architecture co-design",
    title: "For frontier and platform teams planning their own silicon.",
    points: [
      "Decode and prefill architecture for large mixture-of-experts and long-context models: memory placement, expert routing, persistent execution and the package around them.",
      "Cycle-level simulators and RTL for the blocks that set your cost per token, built and measured on your model before you commit.",
      "A design partner that ships open, checkable numbers, working beside your own architecture team.",
    ],
    path: ["Architecture study · months 1–3", "Simulator and RTL proof · months 4–12", "Block or full-chip tape-out"],
  },
];

/** The two ways in: compact cores we take to tape-out fast, and rack-scale co-design. */
export function StoryScale() {
  return (
    <section id="scale" className="story moc-scale" aria-labelledby="scale-head">
      <h2 id="scale-head">From one die at the edge to the rack</h2>
      <p>
        Most teams do not need a reticle-sized chip to win. Many need a small, fast core around one model, delivered
        on a schedule they can plan a product around. Others need a partner for the architecture of their next
        accelerator. We do both, and both start with a paid proof of concept on your own model.
      </p>
      <div className="moc-scale__cards">
        {SCALES.map((scale) => (
          <div key={scale.tag} className="moc-scale__card">
            <p className="moc-scale__tag">{scale.tag}</p>
            <h3>{scale.title}</h3>
            <ul>
              {scale.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ol className="moc-scale__path">
              {scale.path.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Readout({ children, source, href }: { children: ReactNode; source: string; href: string }) {
  return (
    <figure className="story__readout">
      <dl>{children}</dl>
      <figcaption>
        <Link href={href} className="link">
          {source}
        </Link>
      </figcaption>
    </figure>
  );
}

export function StoryBody() {
  return (
    <article className="story">
      <h2 id="past-the-gpu">Designing past the GPU</h2>
      <p>
        A GPU is built to run every model. That is exactly why it runs yours slowly. ASIC-based acceleration pushes
        the whole Pareto frontier for your workloads: speed for a single user, throughput across many, energy per token and cost per token. That takes
        co-design from the multiplier to the token: dataflow, precision, memory placement, the execution model, the
        package and the system around it.
      </p>
      <p>You choose where your core sits on that frontier.</p>
      <DesignSpace />
      <p>Two breakthroughs move the frontier.</p>

      <h3>Weights that never move</h3>
      <p>
        A GPU keeps the weights in HBM and the arithmetic on the die, so every token drags its weights across that
        gap. For PrismML&apos;s Ternary Bonsai 2.5 27B that is 5.70 GB of weights per token, while all of its ternary
        arithmetic fits in about half a square millimetre of logic.
      </p>
      <p>
        We put the memory next to the circuits that use it. In our design study for Ternary Bonsai, each lane sits in
        the middle of the SRAM that holds its share of the weights, so a weight bit travels about 2 mm instead of
        leaving the chip. The token moves; the weights stay put. And they stay reloadable: a new checkpoint, a
        fine-tune or a customer&apos;s adapter is a load, not a tape-out. Customizable models need customizable
        silicon.
      </p>
      <Readout source="Read the Ternary Bonsai study" href={BONSAI}>
        <Figure value="19 mJ" label="per token with the weights in on-chip SRAM, against 212 mJ from HBM" />
        <Figure value="0.48 mm²" label="of logic for all the ternary arithmetic at 1,000 tokens per second" />
      </Readout>

      <h3>One program that never stops</h3>
      <p>
        On four GB300s, DeepSeek-V4.1-Flash spends half of every decode step waiting: hundreds of dependent kernel
        stages, all-reduces between GPUs, memory streaming at a fraction of its peak. More bandwidth does not fix
        waiting.
      </p>
      <p>
        We replace hundreds of kernel launches with one persistent program in a fixed order. Stages hand off with
        flags, and the next layer&apos;s weights stream in while the current layer&apos;s experts are still in flight.
        Then we designed MDA-1, a decode chip shaped around that program.
      </p>
      <Readout source="Read the DeepSeek-V4.1-Flash study" href={DSV41}>
        <Figure value="2.1x" label="the speed for one user" />
        <Figure value="1.87 kW" label="against 3.36 kW for four GB300s" />
        <Figure value="1.5x" label="lower cost per million tokens" />
      </Readout>
      <p>
        Our studies are open: the RTL, the layout scripts, the simulators and the source of every number. We show our
        working, because the number that matters is the one measured on your model.
      </p>

      <h2 id="architectures">Three architectures, one method</h2>
      <p>
        A model decides where its memory lives, and the memory decides the silicon. So we start every core from the
        model&apos;s own arithmetic, one token at a time. Here is that arithmetic for the three families our
        designers have taped out, each computed live on this page.
      </p>

      <h3>State-space models</h3>
      <p>
        A state-space model carries its whole history in a state of fixed size. No cache grows with the context, so
        the core is weights beside their multipliers and a thin lane of registers, rewritten once per token.
      </p>
      <ChipPlate
        kind="ssm"
        title="State-space: a state that never grows"
        sub="One channel of Mamba reading six tokens. Each token sets its own step size dt, which decides how much of each register is kept and how much is written."
        caption="Inputs recorded from the public mamba-130m checkpoint (block 1, channel 656, two of its sixteen states); the recurrence is computed here as the released code writes it. Illustrative, not an Aercrist core."
        description="Figure: one channel of the Mamba state-space model reads the six tokens The, token, moves, full stop, The, weights. For every token the figure computes a step size dt, the fraction of the old state that is kept, and the value written, for a slow and a fast state register. The registers are rewritten in place: while dt is small they hold, and at the second The, where dt jumps to 0.485, the fast register is replaced and the slow one overwritten. After six tokens the state is still two numbers."
      />

      <h3>Hybrid transformers</h3>
      <p>
        A hybrid buys exact recall with a few attention layers and keeps everything else recurrent. Its silicon
        needs both kinds of memory: a fixed state held inside each recurrent tile, and a cache in HBM that grows
        one row at a time.
      </p>
      <ChipPlate
        kind="hybrid"
        title="Hybrid: a fixed state and a growing cache"
        sub="Nine recurrent layers and one attention layer. Each recurrent tile rewrites its own 32 values in place; the attention layer appends a row to its cache and scores every row."
        caption="A ten-layer miniature in the layer order of IBM's Granite 4.0-H, on seeded, untrained weights; the Mamba-2 step and the attention are computed here. Illustrative, not an Aercrist core."
        description="Figure: a token passes through ten layers in the order of IBM's Granite 4.0-H: five recurrent layers, one attention layer, four more recurrent layers. Each recurrent layer holds a state of 32 values that is rewritten in place as the token arrives. At the attention layer the token adds one row to a key-value cache in high-bandwidth memory and is scored against every row; the scores sum to one. After eight tokens the recurrent state is still 288 values, and the cache has grown to eight rows."
      />

      <h3>Mixture-of-experts LLMs</h3>
      <p>
        A large LLM holds hundreds of experts and uses a handful for each token. On our decode chip for
        DeepSeek-V4.1-Flash a hardware router picks 6 of 384 in every layer, and only their weights leave memory.
      </p>
      <ChipPlate
        kind="llm"
        title="LLM: six experts of 384 leave memory"
        sub="Two dies and eight HBM3E stacks to a package. In every layer the router scores all 384 experts, and only the six winners' weights stream to the dies."
        caption={
          <>
            Schematic, not a layout. The router scores are seeded and the top-6 selection is computed here; the
            package is modeled and no chip has been built.{" "}
            <Link href={DSV41} className="link">
              Read the DeepSeek-V4.1-Flash study
            </Link>
          </>
        }
        description="Figure: a chip package with two dies in the middle and eight stacks of HBM3E memory, four above and four below, holding the weights of 384 experts. For each of six layers the router scores every expert and picks six; the weights of those six stream from their stacks into the dies, each with its mixing weight. The other 378 stay where they are."
      />

      <h2 id="work-with-us">How to work with us</h2>
      <p>
        Every engagement starts with a conversation about what you run. Need it fast? On a compressed program, with
        a larger team working in parallel, a core reaches tape-out in as little as four months. The standard path
        runs 12 to 24 months, built to put measured numbers in your hands before any silicon is made.
      </p>
      <ol className="story__steps">
        <li>
          <h3>Proof of concept · months 1–3</h3>
          <p>
            A paid proof-of-concept study of your model under NDA: where the time and energy go, what a core or
            system-on-chip around it looks like, and what it saves against what you pay today.
          </p>
        </li>
        <li>
          <h3>FPGA or core prototype · months 4–12</h3>
          <p>
            Your model running on our design in hardware, with energy per token and latency measured, not
            estimated. You decide on silicon with numbers in hand.
          </p>
        </li>
        <li>
          <h3>TSMC tape-out · months 12–24</h3>
          <p>
            We take the core to tape-out as a single design run, or as a core production line that ships a new core
            every three months to keep pace with your models. Or license the design and build it yourself.
          </p>
        </li>
      </ol>
      <p>
        Running someone else&apos;s model? Buy our cores, tuned for power, speed or context capacity. Every core ships
        with its measured energy per token and the conditions behind it.
      </p>
      <p>
        Your model stays yours. Weights and code are exchanged only under NDA, and a core built around your model
        protects it in silicon. We are booking proof-of-concept studies with enterprise teams now.
      </p>

      <a href="/contact?track=model" className="btn btn--accent story__cta">
        Scope a Model on Chip build
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>
      <p className="story__fine">partners@aercrist.com · Ben reads and replies to every message himself.</p>
    </article>
  );
}
