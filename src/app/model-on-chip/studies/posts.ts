/* Every post, newest first. The blog index (/blog) and the home page both list from here:
   add a post by adding a row at the top. */

export type Post = { title: string; description: string; href: string; date: string };

export const POSTS: Post[] = [
  {
    title: "We designed hardware around PrismML’s Ternary Bonsai to see what it changes",
    description: "A research experiment with a 1.75-bit language model on an open 7 nm kit: what we asked, what we found, and the full technical note.",
    href: "/model-on-chip/studies/ternary-bonsai-27b-silicon",
    date: "2026-11-29",
  },
  {
    title: "We laid out the inner loop of Thinking Machines’ Inkling 2 Small",
    description: "A technical note: float versus exact accumulation in an NVFP4 dot-product block, placed and routed on ASAP7. Built two ways, with what was laid out and what was not.",
    href: "/model-on-chip/studies/inkling-2-small-inner-loop-silicon",
    date: "2026-11-26",
  },
  {
    title: "We designed a decode chip for DeepSeek-V4.1-Flash",
    description: "An open hardware study. Half of each decode step is wait time. We show what a chip does about it.",
    href: "/model-on-chip/studies/deepseek-v41-flash-decode-silicon",
    date: "2026-11-17",
  },
  {
    title: "Four TPUs in one year",
    description: "Google just showed where AI silicon is going.",
    href: "/model-on-chip/studies/four-tpus-one-year-specialised-silicon",
    date: "2026-11-09",
  },
];
