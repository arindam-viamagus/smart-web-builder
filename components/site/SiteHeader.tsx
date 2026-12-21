import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/blocks/schemas";
import { DesktopNav, MobileNav } from "./SiteNav";

export function SiteHeader({ site }: { site: Site }) {
  const grievance = site.nav.flatMap((n) => n.children ?? []).find((c) => c.href === "/customer-grievance");
  return (
    <>
    <div className="bg-surface-inverse text-xs text-fg-inverse-muted sm:text-sm">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2 sm:px-8">
        <p className="hidden sm:block">{site.tagline}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5">
          <a href={`mailto:${site.footer.email}`} className="text-fg-inverse underline-offset-4 hover:underline">
            {site.footer.email}
          </a>
          {grievance && (
            <Link href={grievance.href} className="text-fg-inverse underline-offset-4 hover:underline">
              {grievance.label}
            </Link>
          )}
        </div>
      </div>
    </div>
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 shadow-[0_1px_0_rgb(28_41_64/0.02)] backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <nav aria-label="Main" className="relative mx-auto flex h-header w-full max-w-page items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="shrink-0" aria-label={`${site.name}, home`}>
          <Image src={site.logo.src} alt="" width={190} height={41} loading="eager" className="h-9 w-auto sm:h-10" />
        </Link>
        <DesktopNav nav={site.nav} />
        <MobileNav nav={site.nav} />
      </nav>
    </header>
    </>
  );
}
