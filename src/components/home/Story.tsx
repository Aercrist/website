import Link from "next/link";
import type { ReactNode } from "react";
import { ChipPlate } from "./ChipPlate";

/* The landing story: what Aercrist does and how to work with us, as one long read in the home column.
   Every figure here comes from an open study on the blog; change a number there and change it here. */

const MAILTO = "mailto:partners@aercrist.com?subject=Tell%20us%20what%20you%20run";

const DSV41 = "/blog/deepseek-v41-flash-decode-silicon";
const INKLING = "/blog/inkling-2-small-on-purpose-built-silicon";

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
        This month we published two open hardware studies. A core for{" "}
        <Link href={INKLING} className="link">
          Thinking Machines&apos; Inkling 2 Small
        </Link>{" "}
        runs it <b>3–4x faster</b> for one user than B300 GPUs. A decode chip for{" "}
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
      <h2>Designing past the GPU</h2>
      <p>
        A GPU is built to run every model. That is exactly why it runs yours slowly. ASIC-based acceleration pushes
        the whole Pareto frontier for your workloads: speed for a single user, throughput across many, energy per token and cost per token. That takes
        co-design from the multiplier to the token: dataflow, precision, memory placement, the execution model, the
        package and the system around it. Two breakthroughs make it happen.
      </p>

      <h3>Weights that never move</h3>
      <p>
        A GPU keeps the weights in HBM and the arithmetic on the die, so every token drags its weights across that
        gap. For Inkling 2 Small that is gigabytes per token, and arithmetic is a sliver of the time.
      </p>
      <ChipPlate
        kind="tile"
        caption="fig. a die tile: each SRAM bank of weights beside the MAC array that reads it · illustrative"
        description="Illustration of a die tile: rows of SRAM banks filled with weight bytes, each next to a multiply-accumulate array, with the on-chip network between the rows. Three tokens travel the network at once; as each reaches a tile it branches into that tile's array, which reads the bytes beside it. The weights never move."
      />
      <p>
        We put the memory next to the circuits that use it. Our Inkling 2 Small core holds all 393 GB of the
        checkpoint in SRAM across 521 dies, each bank beside the multipliers that read it. The token moves; the
        weights stay put. And they stay reloadable: a new checkpoint, a fine-tune or a customer&apos;s adapter is a
        load, not a tape-out. Customizable models need customizable silicon.
      </p>
      <Readout source="Read the Inkling 2 Small study" href={INKLING}>
        <Figure value="3–4x" label="faster for one user than B300 GPUs" />
        <Figure value="4x" label="the tokens per joule" />
      </Readout>

      <h3>One program that never stops</h3>
      <p>
        On four GB300s, DeepSeek-V4.1-Flash spends half of every decode step waiting: hundreds of dependent kernel
        stages, all-reduces between GPUs, memory streaming at a fraction of its peak. More bandwidth does not fix
        waiting.
      </p>
      <ChipPlate
        kind="package"
        caption="fig. a package: four compute dies between HBM stacks, running one persistent program · illustrative"
        description="Illustration of a chip package: four compute dies in the middle and two stacks of high-bandwidth memory on each side. The dies are filled with one program written as a chain of stages. All four dies run their stages at once, handing off at flags, while the next weights stream in from the memory stack beside each die."
      />
      <p>
        We replace hundreds of kernel launches with one persistent program in a fixed order. Stages hand off with
        flags, and the next layer&apos;s weights stream in while the current layer&apos;s experts are still in flight.
        Then we built MDA-1, a decode chip shaped around that program.
      </p>
      <Readout source="Read the DeepSeek-V4.1-Flash study" href={DSV41}>
        <Figure value="2.1x" label="the speed for one user" />
        <Figure value="1.87 kW" label="against 3.36 kW for four GB300s" />
        <Figure value="1.5x" label="lower cost per million tokens" />
      </Readout>
      <p>
        Both studies are open: the simulators, the calibration and the RTL. We show our working, because the number
        that matters is the one measured on your model.
      </p>

      <h2 id="work-with-us">How to work with us</h2>
      <p>
        Every engagement starts with a conversation about what you run. From there, three ways in, each built to
        put measured numbers in your hands before any silicon is made.
      </p>
      <ChipPlate
        kind="wafer"
        caption="fig. the design flow signed off stage by stage, each with a measured number, before any silicon · illustrative"
        description="Illustration of a silicon wafer drawn with the words of the design flow: architecture, RTL, verification, physical design, timing closure, GDSII and tape-out. Each stage lights in turn and locks in a measured number; only at tape-out does the grid of dies appear."
      />
      <ol className="story__steps">
        <li>
          <h3>Proof of concept</h3>
          <p>
            A paid proof-of-concept study of your model: where the time and energy go, what a core or system-on-chip
            around it looks like, and what it saves against what you pay today.
          </p>
        </li>
        <li>
          <h3>Measure</h3>
          <p>
            Your model running on our design, with energy per token measured, not estimated. You decide on the core
            with numbers in hand.
          </p>
        </li>
        <li>
          <h3>Build</h3>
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

      <a href={MAILTO} className="btn btn--accent story__cta">
        Tell us what you run
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>
      <p className="story__fine">partners@aercrist.com · Ben reads and replies to every message himself.</p>
    </article>
  );
}
