import { Container } from "@/components/blocks/Container";

// What every page shows while it loads: the same shape as a real page (title band,
// then text), so the real content drops into place without anything jumping.
// It is tall enough to keep the footer below the screen until the page arrives.
const bar = "rounded-control bg-line/70 motion-safe:animate-pulse";

const band = "rounded-control bg-fg-inverse/10 motion-safe:animate-pulse";

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page" className="min-h-dvh">
      <div className="bg-surface-inverse-deep">
        <Container className="pt-12 pb-24 sm:pt-16 sm:pb-44">
          <div className={`${band} h-4 w-40`} />
          <div className={`${band} mt-6 h-10 w-2/3 max-w-xl sm:h-12`} />
        </Container>
      </div>
      <Container className="py-section">
        <div className="max-w-reading space-y-4">
          <div className={`${bar} h-7 w-1/2`} />
          <div className={`${bar} h-4 w-full`} />
          <div className={`${bar} h-4 w-full`} />
          <div className={`${bar} h-4 w-5/6`} />
          <div className={`${bar} h-4 w-full`} />
          <div className={`${bar} h-4 w-3/4`} />
        </div>
      </Container>
    </div>
  );
}

export function FooterSkeleton() {
  return <div aria-hidden className="min-h-[24rem] bg-surface-inverse-deep" />;
}
