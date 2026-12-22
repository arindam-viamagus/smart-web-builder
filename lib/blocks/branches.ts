import type { BranchLocatorBlock, BranchMapBlock, Page } from "./schemas";

export type Branch = BranchLocatorBlock["branches"][number];

export const listedBranches = (page: Page): Branch[] => page.blocks.flatMap((b) => (b.type === "BranchLocator" ? b.branches : []));

/** What the map calls a branch: its place, which is not always its name ("Head Office"). */
export const branchPlace = (b: Branch) => b.mapLabel ?? b.name;

/** Places on a BranchMap without a listed branch, and listed branches the map leaves out. */
export function branchMapProblems(map: Pick<BranchMapBlock, "states">, branches: Branch[]): string[] {
  const key = (state: string, place: string) => `${place}, ${state}`;
  const onMap = map.states.flatMap((s) => s.places.map((p) => key(s.name, p)));
  const listed = branches.map((b) => key(b.state, branchPlace(b)));
  return [
    ...onMap.filter((k) => !listed.includes(k)).map((k) => `${k} is on the branch map but has no branch on the Contact page, so it has no pin or address`),
    ...listed.filter((k) => !onMap.includes(k)).map((k) => `${k} is a branch on the Contact page but is missing from the branch map's states`),
  ];
}
