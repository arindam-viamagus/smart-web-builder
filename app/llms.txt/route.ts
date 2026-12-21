import { llmsTxt } from "@/lib/seo/llms";

// A short guide to this site for AI assistants (https://llmstxt.org).
export async function GET() {
  return new Response(await llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
