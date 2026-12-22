import { Suspense } from "react";
import type { Block } from "@/lib/blocks/schemas";
import { Reveal } from "@/components/motion/Reveal";
import { AprCalculator } from "./AprCalculator";
import { BranchLocator } from "./BranchLocator";
import { BranchMap } from "./BranchMap";
import { BuildJourney } from "./BuildJourney";
import { Checklists } from "./Checklists";
import { ContactDetails } from "./ContactDetails";
import { ContactForm } from "./ContactForm";
import { Cta } from "./Cta";
import { DocumentList } from "./DocumentList";
import { EmiCalculator } from "./EmiCalculator";
import { Faq } from "./Faq";
import { FeatureList } from "./FeatureList";
import { Hero } from "./Hero";
import { HeroCarousel } from "./HeroCarousel";
import { LinkTabs } from "./LinkTabs";
import { LogoGrid } from "./LogoGrid";
import { MediaText } from "./MediaText";
import { PageHeader } from "./PageHeader";
import { PeopleGrid } from "./PeopleGrid";
import { PrepaymentCalculator } from "./PrepaymentCalculator";
import { ProcessSteps } from "./ProcessSteps";
import { ProductCards } from "./ProductCards";
import { Prose } from "./Prose";
import { RateTable } from "./RateTable";
import { RichText } from "./RichText";

function renderBlock(block: Block, path: string) {
  switch (block.type) {
    case "Hero":
      return <Hero {...block} />;
    case "HeroCarousel":
      return <HeroCarousel {...block} />;
    case "PageHeader":
      return <PageHeader {...block} />;
    case "RichText":
      return <RichText {...block} />;
    case "Prose":
      return <Prose {...block} />;
    case "MediaText":
      return <MediaText {...block} />;
    case "ProductCards":
      return <ProductCards {...block} />;
    case "FeatureList":
      return <FeatureList {...block} />;
    case "Checklists":
      return <Checklists {...block} />;
    case "RateTable":
      return <RateTable {...block} />;
    case "EmiCalculator":
      return <EmiCalculator {...block} />;
    case "PrepaymentCalculator":
      // It starts from today's date, so only this section waits for the visitor's
      // request; the rest of the page is served ready-made.
      return (
        <Suspense fallback={<div className="min-h-[56rem] bg-surface-subtle" />}>
          <PrepaymentCalculator {...block} />
        </Suspense>
      );
    case "AprCalculator":
      return <AprCalculator {...block} />;
    case "Faq":
      return <Faq {...block} />;
    case "Cta":
      return <Cta {...block} />;
    case "ContactDetails":
      return <ContactDetails {...block} />;
    case "ContactForm":
      return <ContactForm {...block} />;
    case "BranchLocator":
      return <BranchLocator {...block} />;
    case "DocumentList":
      return <DocumentList {...block} />;
    case "LogoGrid":
      return <LogoGrid {...block} />;
    case "PeopleGrid":
      return <PeopleGrid {...block} />;
    case "ProcessSteps":
      return <ProcessSteps {...block} />;
    case "BuildJourney":
      return <BuildJourney {...block} />;
    case "BranchMap":
      return <BranchMap {...block} />;
    case "LinkTabs":
      return <LinkTabs {...block} currentPath={path} />;
  }
}

// Each block is wrapped with data attributes so the draft preview can
// outline it and copy a reference like [RateTable #3 · home-loan].
export function BlockRenderer({ blocks, slug }: { blocks: Block[]; slug: string }) {
  const path = slug === "home" ? "/" : `/${slug}`;
  return (
    <>
      {blocks.map((block, i) => (
        <section key={i} data-block={block.type} data-block-index={i + 1} data-page={slug}>
          {/* The first block (page title or hero) arrives with the page; later ones arrive as you scroll. */}
          {i === 0 ? renderBlock(block, path) : <Reveal>{renderBlock(block, path)}</Reveal>}
        </section>
      ))}
    </>
  );
}
