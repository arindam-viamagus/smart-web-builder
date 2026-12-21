import { pageSchema, type Page } from "@/lib/blocks/schemas";

export function parsePage(raw: string, where: string): Page {
  const result = pageSchema.safeParse(JSON.parse(raw));
  if (!result.success) {
    throw new Error(`Invalid page content in ${where}:\n${result.error.message}`);
  }
  return result.data;
}
