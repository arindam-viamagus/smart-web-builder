import Image from "next/image";
import { Skyline } from "@/components/art/Skyline";
import { Reveal } from "@/components/motion/Reveal";
import type { Site } from "@/lib/blocks/schemas";
import { SmartLink } from "@/components/ui/SmartLink";

export function SiteFooter({ site }: { site: Site }) {
  const { footer } = site;
  return (
    <footer data-component="SiteFooter" className="overflow-hidden bg-surface-inverse-deep text-fg-inverse">
      <Reveal>
        <div className="mx-auto w-full max-w-page px-5 pt-16 sm:px-8 sm:pt-20">
          <p className="max-w-3xl font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">{site.tagline}</p>
          <Skyline className="mt-10 block aspect-[1200/222] min-h-28 w-full text-accent-inverse/50" />
        </div>
      </Reveal>
      <div className="mx-auto grid w-full max-w-page gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image src={site.logo.src} alt={site.name} width={220} height={48} className="h-10 w-auto brightness-0 invert" />
          <address className="mt-6 text-sm leading-relaxed not-italic text-fg-inverse-muted">
            {footer.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <p className="mt-4 text-sm">
            <a href={`mailto:${footer.email}`} className="font-medium text-fg-inverse underline underline-offset-4 hover:no-underline">
              {footer.email}
            </a>
          </p>
          {footer.social.length > 0 && (
            <ul className="mt-4 flex gap-3">
              {footer.social.map((s) => (
                <li key={s.href}>
                  <SmartLink href={s.href} className="inline-flex items-center gap-2 rounded-control border border-fg-inverse-muted/40 px-3 py-1.5 text-sm font-medium text-fg-inverse hover:bg-fg-inverse/10">
                    {s.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          )}
        </div>
        {footer.columns.map((col) => (
          <div key={col.heading}>
            <h2 className="text-lg font-semibold text-fg-inverse">{col.heading}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <SmartLink href={l.href} className="text-fg-inverse-muted underline-offset-4 hover:text-fg-inverse hover:underline">
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-fg-inverse/10">
        <div className="mx-auto w-full max-w-page space-y-1 px-5 py-5 text-sm text-fg-inverse-muted sm:px-8">
          {footer.legal.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      </div>
    </footer>
  );
}
