import { ButtonLink } from "@/components/blocks/ButtonLink";
import { Container } from "@/components/blocks/Container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-bold text-fg-heading">We couldn&apos;t find that page</h1>
      <p className="mt-4 text-fg-muted">The page may have moved. You can start again from the home page.</p>
      <div className="mt-8">
        <ButtonLink href="/" label="Go to the home page" />
      </div>
    </Container>
  );
}
