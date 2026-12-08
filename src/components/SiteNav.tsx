"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { GROUPS, INVESTOR_CTA, isCurrentGroup, SCOPE_CTA, type SiteLink } from "@/lib/site-map";

/* The site's one navigation: direct links for the four lines of work, then a disclosure per menu group (WAI-ARIA
   "disclosure navigation", not role="menu").
   Every link is in the server HTML; CSS hides the closed panels, and the footer lists the same links for
   readers without script. Under 60rem a Menu button discloses the whole list with every group expanded.
   A group closes when one of its links is clicked, on Escape, on a press outside and when focus leaves the nav. */

function NavLink({ link, current }: { link: SiteLink; current: boolean }) {
  const body = (
    <>
      <span className="nav__link-label">
        {link.label}
        {link.external ? (
          <svg className="nav__ext" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
            <path d="M5 11l6-6M6 5h5v5" />
          </svg>
        ) : null}
      </span>
      {link.note ? <span className="nav__link-note">{link.note}</span> : null}
      {link.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );
  if (link.external) {
    return (
      <a href={link.href} className="nav__link" target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    );
  }
  if (link.plain) {
    return (
      <a href={link.href} className="nav__link">
        {body}
      </a>
    );
  }
  return (
    <Link href={link.href} className="nav__link" aria-current={current ? "page" : undefined}>
      {body}
    </Link>
  );
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const id = useId();

  function closeAll() {
    setOpen(null);
    setMenu(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || (!open && !menu)) return;
    const button = open ? nav.current?.querySelector<HTMLButtonElement>(`[data-group="${open}"]`) : null;
    const toggle = nav.current?.querySelector<HTMLButtonElement>(".nav__toggle");
    closeAll();
    (button && button.offsetParent ? button : toggle)?.focus();
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) closeAll();
  }

  function onBlur(event: FocusEvent<HTMLElement>) {
    if (!nav.current?.contains(event.relatedTarget as Node | null)) closeAll();
  }

  // A press anywhere outside closes whatever is open. The listener exists only while something is open.
  const anyOpen = open !== null || menu;
  useEffect(() => {
    if (!anyOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) {
        setOpen(null);
        setMenu(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [anyOpen]);

  return (
    <nav
      ref={nav}
      className="nav"
      aria-label="Main"
      data-menu-open={menu || undefined}
      onKeyDown={onKeyDown}
      onClick={onClick}
      onBlur={onBlur}
    >
      <button
        type="button"
        className="nav__toggle"
        aria-expanded={menu}
        aria-controls={`${id}-list`}
        onClick={() => {
          setMenu((m) => !m);
          setOpen(null);
        }}
      >
        <span>{menu ? "Close" : "Menu"}</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
          {menu ? <path d="M4 4l8 8M12 4l-8 8" /> : <path d="M2 5h12M2 11h12" />}
        </svg>
      </button>
      <ul id={`${id}-list`} className="nav__list">
        {GROUPS.map((group) => {
          const isOpen = open === group.id;
          const panelId = `${id}-${group.id}`;
          const current = isCurrentGroup(group, pathname);
          if (group.href) {
            return (
              <li key={group.id} className="nav__group nav__group--direct" data-current={current || undefined}>
                <Link href={group.href} className="nav__button nav__direct" aria-current={current ? "page" : undefined}>
                  {group.label}
                </Link>
              </li>
            );
          }
          return (
            <li key={group.id} className="nav__group" data-open={isOpen || undefined} data-current={current || undefined}>
              <button
                type="button"
                className="nav__button"
                data-group={group.id}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : group.id)}
              >
                {group.label}
                <svg className="nav__chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
              <span className="nav__label" aria-hidden>
                {group.label}
              </span>
              <div id={panelId} className={`nav__panel nav__panel--${group.sections.length > 1 ? "wide" : "narrow"}`}>
                {group.sections.map((section, i) => (
                  <div key={section.label || i} className="nav__section">
                    {section.label ? <p className="nav__section-label">{section.label}</p> : null}
                    <ul>
                      {section.links.map((link) => (
                        <li key={link.href}>
                          <NavLink link={link} current={!link.href.includes("#") && link.href === pathname} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          );
        })}
        <li className="nav__group nav__group--direct">
          <Link href={INVESTOR_CTA.href} className="nav__button nav__direct">
            {INVESTOR_CTA.label}
          </Link>
        </li>
        {pathname !== SCOPE_CTA.href ? (
          <li className="nav__cta">
            <Link href={SCOPE_CTA.href} className="btn btn--accent btn--small">
              {SCOPE_CTA.label}
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
