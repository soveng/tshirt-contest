import { sec08 } from "./sec-08";
import { sec09 } from "./sec-09";
import type { Contest, Phase } from "./types";

/** Newest first. */
export const CONTESTS: Contest[] = [sec09, sec08];

export function getContest(id: string): Contest | undefined {
  return CONTESTS.find((c) => c.id === id);
}

export function currentContest(): Contest {
  return CONTESTS[0];
}

export function phase(c: Contest, now: number): Phase {
  if (now <= c.closesAt) return "open";
  return c.resultsPublished ? "final" : "judging";
}
