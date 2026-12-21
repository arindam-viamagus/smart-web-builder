import type { ReactNode } from "react";

// Layout primitives every block uses, so widths and spacing stay consistent.

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-page px-5 sm:px-8 ${className}`}>{children}</div>;
}

const tones = {
  default: "bg-surface text-fg",
  subtle: "bg-surface-subtle text-fg",
  brand: "bg-surface-inverse text-fg-inverse",
} as const;
export type Tone = keyof typeof tones;

/** A full-width band with the standard vertical rhythm. */
export function Section({
  children,
  tone = "default",
  className = "",
  compact = false,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={`${tones[tone]} ${compact ? "py-section-sm" : "py-section"}`}>
      <Container className={className}>{children}</Container>
    </div>
  );
}

export function SectionHeading({
  children,
  align = "left",
  inverse = false,
  as: Tag = "h2",
}: {
  children: ReactNode;
  align?: "left" | "center";
  inverse?: boolean;
  as?: "h2" | "h3";
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <Tag
        className={`text-2xl font-semibold tracking-tight text-balance sm:text-3xl ${inverse ? "text-fg-inverse" : "text-fg-heading"}`}
      >
        {children}
      </Tag>
      <span
        aria-hidden
        className={`mt-3 block h-1 w-12 rounded-full ${inverse ? "bg-fg-inverse-muted" : "bg-accent"} ${align === "center" ? "mx-auto" : ""}`}
      />
    </div>
  );
}
