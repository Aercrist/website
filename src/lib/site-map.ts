import { POSTS } from "@/app/model-on-chip/studies/posts";
import { SECTORS } from "@/components/sensing/use-cases";

/* Every page, file and outside link the site points to, in one place. The header menus (SiteNav), the footer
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
  /* paths that make this group current: "/" matches only itself, anything else matches as a prefix */
  match: string[];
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
export const X_PROFILE: SiteLink = { label: "X @benblainex", href: "https://x.com/benblainex", external: true };

export const GROUPS: SiteGroup[] = [
  {
    id: "sensing",
    label: "Sensing",
    match: ["/"],
    sections: [
      {
        links: [
          { label: "Overview", href: "/", note: "Always-on sensing, on almost no power." },
          { label: "How it works", href: "/#how-it-works", note: "Sense, understand, act.", plain: true },
          { label: "Industries", href: "/#industries", note: "Where it goes, from water mains to wards.", plain: true },
        ],
      },
      {
        label: "Industries by sector",
        links: SECTORS.map((sector) => ({ label: sector.name, href: `/#sector-${sector.slug}`, plain: true })),
      },
    ],
  },
  {
    id: "model-on-chip",
    label: "Model on Chip",
    match: ["/model-on-chip"],
    sections: [
      {
        links: [
          { label: "Overview", href: "/model-on-chip", note: "Custom cores designed around the models you ship." },
          { label: "Market map", href: "/model-on-chip/market", note: "Who builds inference silicon.", plain: true },
          {
            label: "Ternary Bonsai presentation",
            href: "/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation",
            note: "The study as a full-screen presentation.",
            plain: true,
          },
        ],
      },
      {
        label: "Studies",
        links: [
          ...POSTS.map((post) => ({ label: post.short, href: post.href })),
          { label: "All studies", href: "/model-on-chip/studies" },
        ],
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
          { label: "About", href: "/about", note: "The company and who runs it." },
          { label: "Press and media kit", href: "/press", note: "Logos, colours and approved descriptions." },
          { label: "Contact", href: "/contact", note: "Ben reads and replies to every message himself." },
        ],
      },
    ],
  },
];

export function isCurrentGroup(group: SiteGroup, pathname: string) {
  return group.match.some((m) => (m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`)));
}
