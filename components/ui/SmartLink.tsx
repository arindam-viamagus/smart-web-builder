import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

// One link component for the whole site: client-side navigation for site
// pages, new tab for documents and other websites.
export function isExternal(href: string) {
  return /^https?:\/\//.test(href) || /\.(pdf|docx?)$/i.test(href);
}

export function SmartLink({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (href.startsWith("/") && !isExternal(href)) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const ext = isExternal(href);
  return (
    <a href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}
