/* Every post, newest first. The blog index (/blog) and the home page both list from here:
   add a post by adding a row at the top. */

export type Post = { title: string; description: string; href: string; date: string };

export const POSTS: Post[] = [
  {
    title: "We designed a decode chip for DeepSeek-V4.1-Flash",
    description: "An open hardware study. Half of each decode step is wait time. We show what a chip does about it.",
    href: "/blog/deepseek-v41-flash-decode-silicon",
    date: "2026-11-17",
  },
  {
    title: "We designed a core for Inkling 2 Small",
    description: "An open hardware study. We compare reloadable weights on the die with B300 GPUs.",
    href: "/blog/inkling-2-small-on-purpose-built-silicon",
    date: "2026-11-15",
  },
  {
    title: "Four TPUs in one year",
    description: "Google just showed where AI silicon is going.",
    href: "/blog/four-tpus-one-year-specialised-silicon",
    date: "2026-11-09",
  },
];
