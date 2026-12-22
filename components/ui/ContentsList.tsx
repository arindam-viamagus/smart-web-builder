"use client";

import { useEffect, useRef, useState } from "react";
import { activeAt, turningPoints } from "@/lib/activeSection";

type Props = { items: { id: string; label: string }[]; className?: string };

// The "On this page" list. The title of the section being read turns bolder as its
// heading passes the middle of the screen. The extra weight is an outline on the
// letters, so the words keep their width and never wrap differently.
export function ContentsList({ items, className = "" }: Props) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const ids = items.map((item) => item.id).join(" ");

  useEffect(() => {
    const headings = ids.split(" ").map((id) => document.getElementById(id));
    if (headings.some((h) => !h)) return;
    const root = document.documentElement;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const max = root.scrollHeight - root.clientHeight;
      const tops = headings.map((h) => h!.getBoundingClientRect().top + y);

      // Following a link puts its heading near the top of the screen, where the next one may
      // already be past the middle. Until the reader scrolls on, the title they chose wins.
      const chosen = headings.findIndex((h) => `#${h!.id}` === decodeHash());
      const landing = Math.min(max, tops[chosen] - parseFloat(getComputedStyle(root).scrollPaddingTop));
      setActive(chosen >= 0 && Math.abs(y - landing) <= 2 ? chosen : activeAt(turningPoints(tops, root.clientHeight, max), y));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };

    schedule();
    // Pictures and fonts that load late move the headings.
    const resized = new ResizeObserver(schedule);
    resized.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [ids]);

  // On a low screen the list scrolls by itself: keep the highlighted title in view.
  useEffect(() => {
    const box = nav.current;
    const link = box?.querySelector('[aria-current="location"]');
    if (!box || !link || box.scrollHeight <= box.clientHeight) return;
    const [outer, inner] = [box.getBoundingClientRect(), link.getBoundingClientRect()];
    if (inner.top < outer.top) box.scrollTop -= outer.top - inner.top;
    else if (inner.bottom > outer.bottom) box.scrollTop += inner.bottom - outer.bottom;
  }, [active]);

  return (
    <nav ref={nav} data-component="ContentsList" aria-labelledby="on-this-page" className={className}>
      <h2 id="on-this-page" className="font-semibold text-fg-heading">
        On this page
      </h2>
      <ol className="mt-3 border-l border-line-strong">
        {items.map((item, i) => (
          <li key={item.id} className="relative">
            <span
              aria-hidden
              className={`absolute inset-y-1 left-0 w-0.5 rounded-full bg-accent transition-opacity duration-350 ${i === active ? "opacity-100" : "opacity-0"}`}
            />
            <a
              href={`#${item.id}`}
              aria-current={i === active ? "location" : undefined}
              className={`embolden block py-1.5 pl-4 text-sm leading-snug underline-offset-4 hover:text-link-hover hover:underline ${
                i === active ? "text-fg-heading" : "text-fg-muted"
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function decodeHash(): string {
  try {
    return decodeURIComponent(window.location.hash);
  } catch {
    return window.location.hash;
  }
}
