import type { NostrEvent } from "nostr-tools";
import { onlyEvents } from "applesauce-relay";

import { RELAYS } from "../contests/shared";
import type { Contest } from "../contests/types";
import { entryFilters } from "../core/entries";
import { relatedFilters, type Snapshot } from "../core/snapshot";
import { eventStore, pool } from "./client";

/**
 * Kind 5 events stay out of the store: it would drop the entries they delete,
 * and the record keeps those entries with a marker.
 */
function storeOrDeletion(event: NostrEvent, onDeletion: (e: NostrEvent) => void): void {
  if (event.kind === 5) onDeletion(event);
  else eventStore.add(event);
}

/** Fetches public/data/<id>.json and adds its events to the store. */
export async function loadSnapshot(c: Contest): Promise<Snapshot> {
  const res = await fetch(`/data/${c.id}.json`);
  if (!res.ok) throw new Error(`Snapshot for ${c.id}: HTTP ${res.status}`);
  const snapshot = (await res.json()) as Snapshot;
  for (const e of [...snapshot.entries, ...snapshot.ratings, ...snapshot.profiles]) eventStore.add(e);
  return snapshot;
}

/** Subscribes to new entries and to the ratings, deletions and profiles of the archived ones. */
export function startLiveIngest(c: Contest, archived: NostrEvent[], onDeletion: (e: NostrEvent) => void): () => void {
  const sub = pool
    .subscription(RELAYS, [...entryFilters(c), ...relatedFilters(c, archived)])
    .pipe(onlyEvents())
    .subscribe((event) => storeOrDeletion(event, onDeletion));
  return () => sub.unsubscribe();
}
