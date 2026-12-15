import { verifyEvent, type Filter, type NostrEvent } from "nostr-tools";

import type { Contest } from "../contests/types";
import { isEntry, listSubmissions } from "./entries";
import { extractImages, type MediaMap } from "./media";
import { rankSubmissions, scoreSubmissions } from "./ratings";

/** The archived events of one contest, stored at public/data/<contest>.json. */
export interface Snapshot {
  contest: string;
  entries: NostrEvent[];
  ratings: NostrEvent[];
  profiles: NostrEvent[];
  deletions: NostrEvent[];
  media: MediaMap;
}

export function emptySnapshot(contest: string): Snapshot {
  return { contest, entries: [], ratings: [], profiles: [], deletions: [], media: {} };
}

/** Events whose signature matches their content. */
export function validEvents(events: NostrEvent[]): NostrEvent[] {
  return events.filter((e) => verifyEvent(e));
}

function sorted(events: Iterable<NostrEvent>): NostrEvent[] {
  return [...events].sort((x, y) => x.created_at - y.created_at || x.id.localeCompare(y.id));
}

/** The NIP-01 fields in one order, so the written JSON does not depend on the relay. */
function canonical(e: NostrEvent): NostrEvent {
  return { id: e.id, pubkey: e.pubkey, created_at: e.created_at, kind: e.kind, tags: e.tags, content: e.content, sig: e.sig };
}

/** Every event once. The stored copy wins over a fresh copy of the same event. */
function union(prev: NostrEvent[], next: NostrEvent[]): NostrEvent[] {
  return sorted(new Map([...next, ...prev].map((e) => [e.id, canonical(e)])).values());
}

/** NIP-01: the newest event per pubkey, and on a tie the lowest id. */
function newestPerPubkey(events: NostrEvent[]): NostrEvent[] {
  const newest = new Map<string, NostrEvent>();
  for (const e of union([], events)) {
    const kept = newest.get(e.pubkey);
    if (!kept || e.created_at > kept.created_at) newest.set(e.pubkey, e);
  }
  return sorted(newest.values());
}

function sortedKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(record).sort(([x], [y]) => (x < y ? -1 : 1)));
}

/** Adds next to prev. Nothing in prev is dropped except profiles replaced by a newer one. */
export function mergeSnapshot(prev: Snapshot, next: Snapshot): Snapshot {
  return {
    contest: prev.contest,
    entries: union(prev.entries, next.entries),
    ratings: union(prev.ratings, next.ratings),
    profiles: newestPerPubkey([...prev.profiles, ...next.profiles]),
    deletions: union(prev.deletions, next.deletions),
    media: sortedKeys({ ...next.media, ...prev.media }),
  };
}

/** Filters for the ratings, author deletions and profiles that belong with these entries. */
export function relatedFilters(c: Contest, entries: NostrEvent[]): Filter[] {
  const authors = [...new Set(entries.map((e) => e.pubkey))];
  // Some relays read an empty array as "any", so the deletions filter waits for entries.
  const deletions: Filter[] = entries.length > 0 ? [{ kinds: [5], authors, "#e": entries.map((e) => e.id) }] : [];
  return [
    { kinds: [1985], authors: c.judges, "#L": [c.ratingNamespace] },
    ...deletions,
    { kinds: [0], authors: [...new Set([...authors, ...c.judges])] },
  ];
}

/** A snapshot of the fetched events that verify: entries that pass isEntry, the rest by kind. */
export function buildSnapshot(c: Contest, candidates: NostrEvent[], related: NostrEvent[]): Snapshot {
  const verified = validEvents(related);
  const ofKind = (kind: number) => verified.filter((e) => e.kind === kind);
  return {
    ...emptySnapshot(c.id),
    entries: validEvents(candidates).filter((e) => isEntry(e, c)),
    ratings: ofKind(1985),
    profiles: ofKind(0),
    deletions: ofKind(5),
  };
}

/** Rated note ids that the archive lacks and the contest does not exclude. */
export function ratedButMissing(s: Snapshot, c: Contest): string[] {
  const stored = new Set([...s.entries.map((e) => e.id), ...c.exclude]);
  return [...scoreSubmissions(s.ratings, c).keys()].filter((id) => !stored.has(id));
}

/** The three entries a preview card shows: the podium once results are published, otherwise the oldest. */
export function previewEntries(s: Snapshot, c: Contest): NostrEvent[] {
  const submissions = listSubmissions(validEvents(s.entries), s.deletions, c);
  const featured = c.resultsPublished
    ? rankSubmissions(submissions, scoreSubmissions(validEvents(s.ratings), c)).map((r) => r.submission)
    : submissions.reverse();
  return featured.slice(0, 3).map((sub) => sub.event);
}

/** Entry image URLs that have no stored copy yet. */
export function unstoredImages(s: Snapshot): string[] {
  const urls = new Set(s.entries.flatMap(extractImages));
  return [...urls].filter((url) => !(url in s.media));
}
