import { POSTS } from "@/app/model-on-chip/studies/posts";
import { SECTORS } from "@/components/sensing/use-cases";

/* Every page, file and outside link the site points to, in one place. The header (SiteNav), the footer
   (SiteFooter), the studies index and the Model on Chip page all read from here, so a new page is added once.
   Studies come from ./model-on-chip/studies/posts.ts. */

export type SiteLink = {
  label: string;
  href: string;
  /* one line under the label in the menus */
  note?: string;
  /* a site outside aercrist.com: opens in a new tab */
  external?: boolean;
  /* a static file or a page outside the app router: a plain <a>, not next/link */
  plain?: boolean;
};

export type SiteSection = { label?: string; links: SiteLink[] };

export type SiteGroup = {
  id: string;
  label: string;
  /* a direct link in the header, in place of a menu; its sections then show in the footer only */
  href?: string;
  /* paths that make this group current: "/" matches only itself, anything else matches as a prefix */
  match: string[];
  /* match the paths exactly, not as prefixes */
  exact?: boolean;
  sections: SiteSection[];
};

export const REPOS: SiteLink[] = [
  {
    label: "Ternary Bonsai 2.5 27B hardware study",
    href: "https://github.com/Aercrist/bonsai27-core-study",
    note: "Ternary lanes, multipliers and Hadamard units laid out on ASAP7, and a per-token budget.",
    external: true,
  },
  {
    label: "Inkling 2 Small hardware study",
    href: "https://github.com/Aercrist/inkling2-core-study",
    note: "The NVFP4 dot-product block built two ways, laid out on ASAP7.",
    external: true,
  },
  {
    label: "DeepSeek-V4.1 accelerator study",
    href: "https://github.com/Aercrist/dsv41-accel-study",
    note: "Simulator, calibration and router RTL.",
    external: true,
  },
];

export const FILES: SiteLink[] = [
  { label: "Media kit", href: "/press/aercrist-media-kit.zip", note: "Every logo in every colourway.", plain: true },
  { label: "Brand quick reference", href: "/press/aercrist-brand-quick-reference.pdf", note: "The brand on one page.", plain: true },
  { label: "Sitemap", href: "/sitemap.xml", note: "Every public URL, for machines.", plain: true },
];

export const CONTACT_EMAIL = "partners@aercrist.com";
export const CONTACT = { label: "Contact", href: "/contact" };
export const SCOPE_CTA = { label: "Scope a Build", href: "/contact" };
export const X_PROFILE: SiteLink = { label: "X @benblainex", href: "https://x.com/benblainex", external: true };

/* The header: four direct links (a group with href) and two menus (Proof, Company), then the Scope a Build
   button. A group with href is one link in the header and keeps its sections for the footer only. */
export const GROUPS: SiteGroup[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/",
    match: ["/"],
    sections: [
      {
        links: [
          { label: "Overview", href: "/", note: "Clean-sheet silicon and edge systems, shaped around one workload." },
          { label: "The physics thesis", href: "/#thesis", plain: true },
          { label: "Three commercial tracks", href: "/#tracks", plain: true },
          { label: "How a build works", href: "/#build", plain: true },
        ],
      },
    ],
  },
  {
    id: "sensing",
    label: "Sensing & Autonomy",
    href: "/sensing",
    match: ["/sensing"],
    sections: [
      {
        links: [
          { label: "Sensing & Autonomy", href: "/sensing", note: "Always-on sensing and edge autonomy at 10 to 150 mW." },
          { label: "Tiered wake-up", href: "/sensing#architecture", plain: true },
          ...SECTORS.map((sector) => ({ label: sector.name, href: `/sensing#sector-${sector.slug}`, plain: true })),
        ],
      },
    ],
  },
  {
    id: "model-on-chip",
    label: "Model on Chip",
    href: "/model-on-chip",
    match: ["/model-on-chip"],
    exact: true,
    sections: [
      {
        links: [
          { label: "Model on Chip", href: "/model-on-chip", note: "Custom inference cores co-designed around your model." },
          { label: "Edge to rack scale", href: "/model-on-chip#scale", plain: true },
          { label: "Three architectures", href: "/model-on-chip#architectures", plain: true },
          { label: "How to work with us", href: "/model-on-chip#work-with-us", plain: true },
        ],
      },
    ],
  },
  {
    id: "deterministic-compute",
    label: "Deterministic Compute",
    href: "/deterministic-compute",
    match: ["/deterministic-compute"],
    sections: [
      {
        links: [
          {
            label: "Deterministic Compute",
            href: "/deterministic-compute",
            note: "Cycle-accurate RTL, FPGA and ASIC datapaths for HFT.",
          },
          { label: "Where jitter comes from", href: "/deterministic-compute#jitter", plain: true },
          { label: "What we compile into RTL", href: "/deterministic-compute#datapath", plain: true },
          { label: "Engagement path", href: "/deterministic-compute#engage", plain: true },
        ],
      },
    ],
  },
  {
    id: "proof",
    label: "Proof",
    match: ["/model-on-chip/studies", "/model-on-chip/market"],
    sections: [
      {
        links: [
          { label: "Open hardware studies", href: "/model-on-chip/studies", note: "RTL, layout and simulators, with every number sourced." },
          { label: "AI silicon market map", href: "/model-on-chip/market", note: "127 companies building inference silicon.", plain: true },
          {
            label: "Ternary Bonsai deck",
            href: "/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation",
            note: "The 27B study as a full-screen presentation.",
            plain: true,
          },
        ],
      },
      {
        label: "Studies",
        links: POSTS.map((post) => ({ label: post.short, href: post.href })),
      },
      { label: "Open repositories", links: REPOS.map((repo) => ({ label: repo.label, href: repo.href, external: true })) },
    ],
  },
  {
    id: "company",
    label: "Company",
    match: ["/about", "/press", "/contact"],
    sections: [
      {
        links: [
          { label: "About", href: "/about", note: "The team and how we build." },
          { label: "Press", href: "/press", note: "Logos, colours and approved descriptions." },
          { label: "Contact", href: "/contact", note: "Ben reads and replies to every message himself." },
        ],
      },
    ],
  },
];

export function isCurrentGroup(group: SiteGroup, pathname: string) {
  return group.match.some((m) =>
    m === "/" || group.exact ? pathname === m : pathname === m || pathname.startsWith(`${m}/`),
  );
}
