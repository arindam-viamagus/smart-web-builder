import { absoluteUrl, ORG } from "@/lib/seo/config";

// A list of this site's resources for AI agents, in the Agentic Resource
// Discovery format (https://agenticresourcediscovery.org/spec/).
// It points to the llms.txt guide, the full text of the site and the sitemap.
const PUBLISHER = "sahayyafinserve.com";

export function GET() {
  const catalog = {
    specVersion: "1.0",
    host: {
      displayName: ORG.name,
      identifier: absoluteUrl("/"),
      documentationUrl: absoluteUrl("/llms.txt"),
      logoUrl: absoluteUrl(ORG.logo),
    },
    entries: [
      {
        identifier: `urn:air:${PUBLISHER}:llms-txt`,
        displayName: `${ORG.name} site guide for AI assistants`,
        type: "text/markdown",
        url: absoluteUrl("/llms.txt"),
        description: `A short guide to the ${ORG.name} website: the company, its loan products and the main pages.`,
        tags: ["llms.txt", "company information", "loans"],
        representativeQueries: [
          `What loans does ${ORG.name} offer?`,
          `How do I contact ${ORG.name}?`,
          `Where are ${ORG.name} branches?`,
        ],
        publisher: { identifier: PUBLISHER, displayName: ORG.legalName },
      },
      {
        identifier: `urn:air:${PUBLISHER}:llms-full-txt`,
        displayName: `Full text of the ${ORG.name} website`,
        type: "text/markdown",
        url: absoluteUrl("/llms-full.txt"),
        description: "The text of every page of the website in one Markdown file.",
        tags: ["llms.txt", "full text"],
        representativeQueries: [
          `What documents do I need for a home loan from ${ORG.name}?`,
          `How do I raise a complaint with ${ORG.name}?`,
        ],
        publisher: { identifier: PUBLISHER, displayName: ORG.legalName },
      },
      {
        identifier: `urn:air:${PUBLISHER}:sitemap`,
        displayName: `${ORG.name} sitemap`,
        type: "application/xml",
        url: absoluteUrl("/sitemap.xml"),
        description: "Every public page of the website.",
        publisher: { identifier: PUBLISHER, displayName: ORG.legalName },
      },
    ],
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    headers: { "Content-Type": "application/ai-catalog+json; charset=utf-8" },
  });
}
