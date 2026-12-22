// The branches listed on the Contact page. The home page map reads them from there, so
// an address is written in one place only.
import "server-only";
import { listedBranches, type Branch } from "@/lib/blocks/branches";
import { getPage } from "./current";

export async function getBranches(): Promise<Branch[]> {
  const page = await getPage("contact");
  return page ? listedBranches(page) : [];
}
