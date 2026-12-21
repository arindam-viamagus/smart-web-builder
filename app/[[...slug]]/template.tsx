import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/PageTransition";

// Remounts on every page change, so each new page gets the gentle fade-in.
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
