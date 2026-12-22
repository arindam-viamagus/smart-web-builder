"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

// The layout effect only matters in the browser; this keeps server rendering quiet.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Brings a section in once, the first time it scrolls into view. The movement
// itself is in tokens.css ("Scroll motion"), keyed on the data-reveal mark, so
// cards can arrive one by one and drawings can draw themselves.
// Sections already on screen when the page opens are never hidden, and without
// JavaScript everything is simply visible.
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useBrowserLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top <= window.innerHeight) return;
    el.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    // Keyboard and in-page search can reach a section before it scrolls in.
    const show = () => (el.dataset.reveal = "shown");
    el.addEventListener("focusin", show);
    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", show);
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
