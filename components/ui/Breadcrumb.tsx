import Link from "next/link";
import type { LinkRef } from "@/lib/blocks/schemas";

// Where the page sits, on the dark band at the top. `trail` is the pages between
// Home and this one.
export function Breadcrumb({ current, trail = [] }: { current: string; trail?: LinkRef[] }) {
  return (
    <nav data-component="Breadcrumb" aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-2 text-fg-inverse-muted">
        {[{ label: "Home", href: "/" }, ...trail].map((l) => (
          <li key={l.href} className="flex items-center gap-2">
            <Link href={l.href} className="font-medium text-fg-inverse underline underline-offset-4 hover:no-underline">
              {l.label}
            </Link>
            <span aria-hidden>/</span>
          </li>
        ))}
        {/* A blog post's name repeats the heading below, so keep it to one line. */}
        <li aria-current="page" className={trail.length ? "line-clamp-1" : ""}>
          {current}
        </li>
      </ol>
    </nav>
  );
}
