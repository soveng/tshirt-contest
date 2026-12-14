import { verifyEvent, type NostrEvent } from "nostr-tools";

import type { MediaMap } from "./media";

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

function union(prev: NostrEvent[], next: NostrEvent[]): NostrEvent[] {
  return sorted(new Map([...prev, ...next].map((e) => [e.id, e])).values());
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
