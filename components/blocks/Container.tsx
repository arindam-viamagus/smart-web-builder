import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl font-semibold tracking-tight text-brand-strong sm:text-3xl">{children}</h2>;
}
