import { llmsFullTxt } from "@/lib/seo/llms";

// The text of every page in one Markdown file, for AI assistants.
export async function GET() {
  return new Response(await llmsFullTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
