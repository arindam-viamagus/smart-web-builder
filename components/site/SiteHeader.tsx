import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/blocks/schemas";
import { DesktopNav, MobileNav } from "./SiteNav";

export function SiteHeader({ site }: { site: Site }) {
  const grievance = site.nav.flatMap((n) => n.children ?? []).find((c) => c.href === "/customer-grievance");
  return (
    <>
    {/* The dark strip the menu bar floats on at the top of the page. */}
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-surface-inverse-deep" />
    <aside data-component="SiteHeader" aria-label="Contact and complaints" className="bg-surface-inverse-deep text-xs text-fg-inverse-muted sm:text-sm">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pt-3 pb-1 sm:px-8">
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
    </aside>
    <header data-component="SiteHeader" className="sticky top-0 z-30 px-3 pt-2 pb-2 sm:px-5">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <nav aria-label="Main" className="relative mx-auto flex h-header w-full max-w-page items-center justify-between gap-6 rounded-card bg-surface px-4 shadow-raised sm:px-6">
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
