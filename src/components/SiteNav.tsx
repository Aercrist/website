import Link from "next/link";

/* The site's one navigation row, under the logo on the home page and the blog index. Four links, plain words.
   Research and Contact are sections of the home page's index. */

const LINKS = [
  { label: "Blog", href: "/blog" },
  { label: "Research", href: "/#research" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;

export function SiteNav({ current }: { current?: (typeof LINKS)[number]["label"] }) {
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
