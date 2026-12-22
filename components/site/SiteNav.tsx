"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "@/components/blocks/ButtonLink";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/lib/blocks/schemas";
import { isExternal } from "@/components/ui/SmartLink";

type Child = NonNullable<NavItem["children"]>[number];

function NavLink({
  href,
  children,
  className,
  onClick,
  "aria-current": ariaCurrent,
}: {
  href: string;
  children: React.ReactNode;
  className: string;
  onClick?: () => void;
  "aria-current"?: "page";
}) {
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onClick} aria-current={ariaCurrent}>
      {children}
    </Link>
  );
}

const Chevron = ({ open }: { open: boolean }) => (
  <svg aria-hidden viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} fill="currentColor">
    <path d="M5.3 7.3 10 12l4.7-4.7 1 1L10 14 4.3 8.3z" />
  </svg>
);

function DropdownItems({ items, onNavigate }: { items: Child[]; onNavigate: () => void }) {
  return (
    <ul className="py-2">
      {items.map((c) =>
        c.children?.length ? (
          <li key={c.label} className="mt-1 border-t border-line pt-1">
            <p className="px-4 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-fg-subtle">{c.label}</p>
            <ul>
              {c.children.map((g) => (
                <li key={g.href}>
                  <NavLink href={g.href} onClick={onNavigate} className="block px-4 py-2 pl-6 text-sm text-fg hover:bg-surface-subtle hover:text-action">
                    {g.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </li>
        ) : (
          <li key={c.href}>
            <NavLink href={c.href} onClick={onNavigate} className="block px-4 py-2 text-sm text-fg hover:bg-surface-subtle hover:text-action">
              {c.label}
            </NavLink>
          </li>
        ),
      )}
    </ul>
  );
}

const topLink =
  "relative inline-flex items-center gap-1 rounded-control px-2 py-2 text-sm whitespace-nowrap xl:px-3 xl:text-[0.9375rem] font-medium text-fg-heading hover:bg-surface-subtle aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-2 xl:aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-accent";

/** Desktop menu bar: disclosure buttons (click, hover or keyboard). */
export function DesktopNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(null);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <ul ref={ref} data-component="DesktopNav" className="hidden items-center lg:flex xl:gap-1">
      {nav.map((item) =>
        item.children?.length ? (
          <li key={item.label} className="relative" onMouseEnter={() => setOpen(item.label)} onMouseLeave={() => setOpen(null)}>
            <button type="button" aria-expanded={open === item.label} onClick={() => setOpen(open === item.label ? null : item.label)} className={topLink}>
              {item.label}
              <Chevron open={open === item.label} />
            </button>
            {open === item.label && (
              <div className="absolute top-full left-0 z-40 min-w-72 pt-2">
                <div className="overflow-hidden rounded-card border border-line bg-surface shadow-raised">
                  <DropdownItems items={item.children} onNavigate={() => setOpen(null)} />
                </div>
              </div>
            )}
          </li>
        ) : item.href ? (
          <li key={item.label} className={item.href === "/contact" ? "ml-2" : ""}>
            {item.href === "/contact" ? (
              <NavLink href={item.href} className={buttonClass("primary", "sm")}>
                {item.label}
              </NavLink>
            ) : (
              <NavLink href={item.href} className={topLink} aria-current={pathname === item.href ? "page" : undefined}>
                {item.label}
              </NavLink>
            )}
          </li>
        ) : null,
      )}
    </ul>
  );
}

/** Phone and tablet menu: one button opens the whole menu; sections expand. */
export function MobileNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div data-component="MobileNav" className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="grid h-11 w-11 place-items-center rounded-control border border-line text-fg-heading"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-var(--spacing-header)-2rem)] overflow-y-auto mt-2 rounded-card bg-surface shadow-raised">
          <ul className="px-5 py-3">
            {nav.map((item) =>
              item.children?.length ? (
                <li key={item.label} className="border-b border-line last:border-0">
                  <details>
                    <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-medium text-fg-heading [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <Chevron open={false} />
                    </summary>
                    <DropdownItems items={item.children} onNavigate={close} />
                  </details>
                </li>
              ) : item.href ? (
                <li key={item.label} className="border-b border-line last:border-0">
                  <NavLink href={item.href} onClick={close} className="block py-3 font-medium text-fg-heading">
                    {item.label}
                  </NavLink>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
