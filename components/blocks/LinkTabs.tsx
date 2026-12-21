import Link from "next/link";
import type { LinkTabsBlock } from "@/lib/blocks/schemas";
import { Container } from "./Container";

// Links between versions of one document. The current page is marked.
export function LinkTabs({ label, items, currentPath }: Omit<LinkTabsBlock, "type"> & { currentPath?: string }) {
  return (
    <Container className="pt-section-sm">
      <nav aria-label={label}>
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((item) => {
            const current = item.href === currentPath;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={`inline-block rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${current ? "border-action bg-action text-action-fg" : "border-line bg-surface text-fg hover:border-action hover:text-action"}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Container>
  );
}
