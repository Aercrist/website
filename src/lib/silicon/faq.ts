import { BEN_EMAIL } from "@/lib/silicon/contact";

export type FaqItem = { id: string; q: string; a: string; source?: { label: string; href: string } };

const ITEMS: FaqItem[] = [
  {
    id: "efficiency",
    q: "What does 10 to 1,000 times more efficient mean?",
    a: "It is energy per inference: the energy the chip uses to run your model once, at comparable accuracy, compared with running the same model on a general-purpose processor such as a CPU, a GPU or an edge AI module. Where a project lands in that range depends on the workload. The gain is smallest when your model already runs on an efficient accelerator, and largest when a general-purpose processor is running a small, always-on model next to its sensors. A gap this size between specialized and general-purpose chips is well documented: a Stanford study of video encoding measured a specialized chip at 500 times the energy efficiency of a general-purpose multicore processor, and found that moving data was the biggest source of waste. Our own measured results are in the technical briefing.",
    source: {
      label: "Hameed et al., ISCA 2010",
      href: "https://mast.stanford.edu/pubs/understanding_sources_of_inefficiency_in_general_purpose_chips",
    },
  },
  {
    id: "why",
    q: "Why a custom chip instead of a Jetson, Hailo or Coral?",
    a: "Those modules are built to run a wide range of models, so for any one job much of their silicon, memory and power budget sits idle. On a drone, a satellite or a battery-powered sensor, that idle capacity shows up as weight, heat and shorter running time. We start from your model and your sensors instead. The network is pruned and quantized (trimmed to the job and run at lower numerical precision), and the chip is designed to run exactly that network while moving as little data as possible, because moving data costs more energy than computing on it. A custom chip pays off when you know what the device has to do and you will build it in volume. Phase 1 and the prototype check both before any chip is designed.",
  },
  {
    id: "updates",
    q: "Can the model be updated after the chip is made?",
    a: "Yes. The chip is reprogrammable. The trained network is loaded into the chip's memory, so you can retrain it and load a new version, and the same chip can run a different network for a different task. What is fixed in silicon is the architecture: how large a network the chip can hold and which operations it runs efficiently. We size that during the prototype phase for the models you expect to run, not only today's.",
  },
  {
    id: "cost",
    q: "What does it cost, and how long does it take?",
    a: "Phase 1 is a fixed fee, set in a short proposal once we understand your hardware, your sensors and your data. Each later phase is quoted as the one before it ends, and the chip's one-off design and fabrication cost (NRE) is quoted once the prototype has settled the specification. The proposal also sets the timing of each phase. A custom chip is a bigger commitment than buying a module, so each phase has to prove its case before you commit to the next.",
  },
  {
    id: "where",
    q: "Where are the chips designed and made?",
    a: "Chips are fabricated at commercial foundries. The team has worked with foundries in the US and Taiwan, and for each project we choose the foundry to fit your program's supply-chain requirements. Before you sign, we set out where the design, fabrication and packaging will take place.",
  },
  {
    id: "ip",
    q: "Who owns what?",
    a: "You own what is specific to your product: your trained models, mission software, data and integration design. You receive a license to use the chip design on your platforms. We keep the reusable building blocks, such as our tools, workflows and generic architecture, so no project pays to reinvent them. Your models and data never go into another customer's work.",
  },
  {
    id: "build",
    q: "Do you build the hardware?",
    a: "No. You make the drone, sensor or device. We design the AI and the chip that run on it, and the module that carries them. For gas-leak detection, we fit the system to the drones your inspection team already flies.",
  },
  {
    id: "start",
    q: "How do we start?",
    a: `Email Ben at ${BEN_EMAIL}. Tell him what you are building, which sensors it carries, and what it needs to do on the device. If there is a fit, the next step is a Phase 1 proposal.`,
  },
];

function pick(ids: string[]) {
  return ids.map((id) => {
    const item = ITEMS.find((entry) => entry.id === id);
    if (!item) throw new Error(`Unknown FAQ item: ${id}`);
    return item;
  });
}

export const HOME_FAQ = pick(["efficiency", "why", "updates", "cost", "where", "ip"]);
export const ABOUT_FAQ = pick(["efficiency", "where", "ip", "build", "start"]);
