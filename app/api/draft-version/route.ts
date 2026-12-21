import { connection } from "next/server";
import { getDraftCommit, isDraftMode } from "@/lib/content/github";

export async function GET() {
  await connection();
  if (!isDraftMode()) return Response.json({ error: "Not a draft preview" }, { status: 404 });
  const commit = await getDraftCommit();
  return Response.json(commit, { headers: { "Cache-Control": "no-store" } });
}
