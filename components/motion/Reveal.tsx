"use client";

import { motion, useInView } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { distance, duration, ease } from "./tokens";

// Fades a section in once, the first time it scrolls into view.
// Sections already on screen when the page opens are never hidden, and without
// JavaScript everything is simply visible.
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [belowFold, setBelowFold] = useState(false);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });

  useLayoutEffect(() => {
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight) setBelowFold(true);
  }, []);

  const hidden = belowFold && !inView;
  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={hidden ? { opacity: 0, y: distance.reveal } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: duration.reveal, ease }}
    >
      {children}
    </motion.div>
  );
}
