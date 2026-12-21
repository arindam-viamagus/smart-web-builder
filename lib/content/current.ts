// Picks the right content source for this deployment.
import "server-only";
import { connection } from "next/server";
import { getDraftPage, getDraftSite, isDraftMode } from "./github";
import { getPublishedPage, getPublishedSite } from "./load";

export { isDraftMode };

export async function getPage(slug: string) {
  if (isDraftMode()) {
    await connection(); // never cache the draft preview
    return getDraftPage(slug);
  }
  return getPublishedPage(slug);
}

export async function getSite() {
  if (isDraftMode()) {
    await connection();
    return getDraftSite();
  }
  return getPublishedSite();
}
