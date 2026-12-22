import Image from "next/image";
import { Skyline } from "@/components/art/Skyline";
import { Reveal } from "@/components/motion/Reveal";
import type { Site } from "@/lib/blocks/schemas";
import { SmartLink } from "@/components/ui/SmartLink";

const isLinkedIn = (href: string) => /^https?:\/\/([\w-]+\.)*linkedin\.com(\/|$)/i.test(href);

/** Decorative: the link's text already says "LinkedIn". */
function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className="size-4 shrink-0">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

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
                    {isLinkedIn(s.href) && <LinkedInLogo />}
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
