import { sec08 } from "./sec-08";
import { sec09 } from "./sec-09";
import type { Contest, Phase } from "./types";

/** Newest first. */
export const CONTESTS: Contest[] = [sec09, sec08];

/** The contest that /judges and /results meant before each contest had its own paths. */
export const LEGACY_CONTEST_ID = sec08.id;

/** A search for the contest hashtag on ants.sh, limited to the days the contest was open. */
export function hashtagSearchUrl(c: Contest): string {
  const day = (unix: number) => new Date(unix * 1000).toISOString().slice(0, 10);
  const query = `#${c.hashtag} since:${day(c.opensAt)} until:${day(c.closesAt)}`;
  return `https://ants.sh/?q=${encodeURIComponent(query).replace(/%20/g, "+")}`;
}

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
