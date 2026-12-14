import { sec08 } from "./contests/sec-08";
import { entryFilters } from "./core/entries";

export { LOOKUP_RELAYS, RELAYS } from "./contests/shared";

/** The contest the legacy app shows until it reads contests from the route. */
export const LEGACY_CONTEST = sec08;

export const JUDGE_PUBKEYS = sec08.judges;
export const JUDGE_SET = new Set(JUDGE_PUBKEYS);
export const RATING_NAMESPACE = sec08.ratingNamespace;
export const ENTRY_FILTERS = entryFilters(sec08);

function day(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}

/** #SovEng on ants.sh, scoped to the contest window */
export const SOVENG_TAG_URL = `https://ants.sh/?q=${encodeURIComponent(
  `#${sec08.hashtag} since:${day(sec08.opensAt)} until:${day(sec08.closesAt)}`,
).replace(/%20/g, "+")}`;

export const CONTEST = { brief: sec08.briefUrl };
