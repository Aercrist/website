/* Every study, newest first. The studies index, the Model on Chip page and the site menu (src/lib/site-map.ts)
   all list from here: add a study by adding a row at the top. `short` is the name the menu shows. */

export type Post = { title: string; short: string; description: string; href: string; date: string };

export const POSTS: Post[] = [
  {
    title: "A chip with Llama 3.1 8B built in: about 24x less energy per token than an H200 (modelled)",
    description: "Modelled, not measured. A paper design compared against one NVIDIA H200, with Monte Carlo bands and a correction against the Taalas HC1.",
    href: "/model-on-chip/studies/llama-3-1-8b-fixed-logic-vs-h200",
    short: "Llama 3.1 8B vs H200",
    date: "2026-12-04",
  },
  {
    title: "We designed hardware around PrismML’s Ternary Bonsai to see what it changes",
    description: "A research experiment with a 1.75-bit language model on an open 7 nm kit: what we asked, what we found, and the full technical note.",
    href: "/model-on-chip/studies/ternary-bonsai-27b-silicon",
    short: "Ternary Bonsai 2.5 27B",
    date: "2026-11-29",
  },
  {
    title: "We laid out the inner loop of Thinking Machines’ Inkling 2 Small",
    description: "A technical note: float versus exact accumulation in an NVFP4 dot-product block, placed and routed on ASAP7. Built two ways, with what was laid out and what was not.",
    href: "/model-on-chip/studies/inkling-2-small-inner-loop-silicon",
    short: "Inkling 2 Small",
    date: "2026-11-26",
  },
  {
    title: "We designed a decode chip for DeepSeek-V4.1-Flash",
    description: "An open hardware study. Half of each decode step is wait time. We show what a chip does about it.",
    href: "/model-on-chip/studies/deepseek-v41-flash-decode-silicon",
    short: "DeepSeek-V4.1-Flash",
    date: "2026-11-17",
  },
  {
    title: "Four TPUs in one year",
    description: "Google just showed where AI silicon is going.",
    href: "/model-on-chip/studies/four-tpus-one-year-specialised-silicon",
    short: "Four TPUs in one year",
    date: "2026-11-09",
  },
];
