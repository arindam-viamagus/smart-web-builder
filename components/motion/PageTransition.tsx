"use client";

import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { distance, duration, ease } from "./tokens";

// The first page a visitor opens is shown at once (no fade on first paint, so it
// loads as fast as before). Pages reached by clicking a link fade in gently.
let firstPageShown = false;

export function PageTransition({ children }: { children: ReactNode }) {
  const animate = firstPageShown;
  useEffect(() => {
    firstPageShown = true;
  }, []);
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: distance.page } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.page, ease }}
    >
      {children}
    </motion.div>
  );
}
