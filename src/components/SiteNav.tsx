import Link from "next/link";

/* The site's one navigation row. Industries is a section of the sensing homepage. */

const LINKS = [
  { label: "Sensing", href: "/" },
  { label: "Industries", href: "/#industries" },
  { label: "Model on Chip", href: "/model-on-chip" },
  { label: "About", href: "/about" },
  { label: "Press", href: "/press" },
  { label: "Contact", href: "/contact" },
] as const;

export type NavLabel = (typeof LINKS)[number]["label"];

export function SiteNav({ current }: { current?: NavLabel }) {
  return (
    <nav className="home-jump" aria-label="Main">
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            {l.href.includes("#") ? (
              <a href={l.href}>{l.label}</a>
            ) : (
              <Link href={l.href} aria-current={current === l.label ? "page" : undefined}>
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
