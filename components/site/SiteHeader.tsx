import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/blocks/schemas";
import { DesktopNav, MobileNav } from "./SiteNav";

export function SiteHeader({ site }: { site: Site }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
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
  );
}
