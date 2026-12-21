import type { Block } from "@/lib/blocks/schemas";
import { ContactDetails } from "./ContactDetails";
import { Cta } from "./Cta";
import { EmiCalculator } from "./EmiCalculator";
import { Faq } from "./Faq";
import { Hero } from "./Hero";
import { ProductCards } from "./ProductCards";
import { RateTable } from "./RateTable";
import { RichText } from "./RichText";

function renderBlock(block: Block) {
  switch (block.type) {
    case "Hero":
      return <Hero {...block} />;
    case "RichText":
      return <RichText {...block} />;
    case "ProductCards":
      return <ProductCards {...block} />;
    case "RateTable":
      return <RateTable {...block} />;
    case "EmiCalculator":
      return <EmiCalculator {...block} />;
    case "Faq":
      return <Faq {...block} />;
    case "Cta":
      return <Cta {...block} />;
    case "ContactDetails":
      return <ContactDetails {...block} />;
  }
}

// Each block is wrapped with data attributes so the draft preview can
// outline it and copy a reference like [RateTable #3 · home-loans].
export function BlockRenderer({ blocks, slug }: { blocks: Block[]; slug: string }) {
  return (
    <>
      {blocks.map((block, i) => (
        <section key={i} data-block={block.type} data-block-index={i + 1} data-page={slug}>
          {renderBlock(block)}
        </section>
      ))}
    </>
  );
}
