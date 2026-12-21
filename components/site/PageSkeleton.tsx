import { Container } from "@/components/blocks/Container";

// What every page shows while it loads: the same shape as a real page (title band,
// then text), so the real content drops into place without anything jumping.
// It is tall enough to keep the footer below the screen until the page arrives.
const bar = "rounded-control bg-line/70 motion-safe:animate-pulse";

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page" className="min-h-dvh">
      <div className="border-b border-line bg-surface-brand-soft">
        <Container className="py-10 sm:py-14">
          <div className={`${bar} h-9 w-2/3 max-w-xl sm:h-10`} />
          <div className={`${bar} mt-5 h-4 w-40`} />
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
  return <div aria-hidden className="min-h-[24rem] border-t border-line bg-surface-subtle" />;
}
