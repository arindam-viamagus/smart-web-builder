import { SmartLink } from "@/components/ui/SmartLink";

// The only button styles allowed on the site.
const variants = {
  primary: "bg-action text-action-fg shadow-sm hover:bg-action-hover",
  secondary: "border-2 border-action text-action hover:bg-action-soft",
  inverse: "bg-surface text-action hover:bg-action-soft",
} as const;

export function buttonClass(variant: keyof typeof variants = "primary", size: "md" | "sm" = "md") {
  const pad = size === "sm" ? "px-5 py-2 text-sm" : "px-6 py-3 text-[0.9375rem]";
  return `group/btn inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] ${pad} ${variants[variant]}`;
}

export function ButtonLink({
  href,
  label,
  variant = "primary",
  size = "md",
}: {
  href: string;
  label: string;
  variant?: keyof typeof variants;
  size?: "md" | "sm";
}) {
  return (
    <SmartLink href={href} className={buttonClass(variant, size)}>
      {label}
      {variant !== "secondary" && (
        <span aria-hidden className="transition-transform duration-150 group-hover/btn:translate-x-0.5">
          →
        </span>
      )}
    </SmartLink>
  );
}
