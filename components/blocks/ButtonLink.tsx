import Link from "next/link";

// The only two button styles allowed on the site.
export function ButtonLink({
  href,
  label,
  variant = "primary",
}: {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
}) {
  const styles =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-strong"
      : "border border-brand text-brand hover:bg-brand-soft";
  const cls = `inline-flex items-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors ${styles}`;
  return href.startsWith("/") ? (
    <Link href={href} className={cls}>
      {label}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {label}
    </a>
  );
}
