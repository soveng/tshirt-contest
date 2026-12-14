// Archives one contest's signed events: npm run snapshot -- <contest id>
import { Relay, type Filter, type NostrEvent } from "nostr-tools";

import { RELAYS } from "../src/contests/shared";
import { entryFilters } from "../src/core/entries";
import { buildSnapshot, mergeSnapshot, ratedButMissing, relatedFilters } from "../src/core/snapshot";
import { contestFromArgs, nextUntil, readSnapshot, writeSnapshot } from "./archive";

const TIMEOUT_MS = 15_000;

/** One REQ until EOSE. A timeout or a relay-side close rejects, so a partial page never passes as complete. */
function query(relay: Relay, filter: Filter): Promise<NostrEvent[]> {
  const events: NostrEvent[] = [];
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => sub.close(`no EOSE within ${TIMEOUT_MS}ms`), TIMEOUT_MS);
    const sub = relay.subscribe([filter], {
      // Longer than our own timer, so the library never ends a slow page as if it were complete.
      eoseTimeout: 2 * TIMEOUT_MS,
      onevent: (event) => events.push(event),
      oneose: () => sub.close(),
      onclose: (reason) => {
        clearTimeout(timer);
        if (reason === "closed by caller") resolve(events);
        else reject(new Error(reason));
      },
    });
  });
}

/** Every event for the filters on one relay, paging each filter back with nextUntil. */
async function fetchFrom(url: string, filters: Filter[]): Promise<NostrEvent[]> {
  const relay = new Relay(url);
  await relay.connect({ timeout: TIMEOUT_MS });
  try {
    const events = new Map<string, NostrEvent>();
    for (const filter of filters) {
      const seen = new Set<string>();
      for (let until = filter.until; ; ) {
        const page = await query(relay, { ...filter, until });
        const next = nextUntil(page, seen);
        for (const e of page) {
          seen.add(e.id);
          events.set(e.id, e);
        }
        if (next === undefined) break;
        until = next;
      }
    }
    return [...events.values()];
  } finally {
    relay.close();
  }
}

/** Events from every relay. A relay that fails is logged and skipped; all of them failing throws. */
async function fetchAll(filters: Filter[]): Promise<NostrEvent[]> {
  const results = await Promise.allSettled(RELAYS.map((url) => fetchFrom(url, filters)));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`skipped ${RELAYS[i]}: ${r.reason}`);
  });
  if (results.every((r) => r.status === "rejected")) throw new Error("Every relay failed. Nothing was written.");
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

const contest = contestFromArgs();
const prev = await readSnapshot(contest.id);
const withEntries = mergeSnapshot(prev, buildSnapshot(contest, await fetchAll(entryFilters(contest)), []));
const related = await fetchAll(relatedFilters(contest, withEntries.entries));
const next = mergeSnapshot(withEntries, buildSnapshot(contest, [], related));
await writeSnapshot(next);

console.log(`${contest.id}: ${next.entries.length} entries (${next.entries.length - prev.entries.length} new)`);
console.log(`ratings: ${next.ratings.length}, profiles: ${next.profiles.length}, deletions: ${next.deletions.length}`);
console.log(`rated but missing: ${ratedButMissing(next, contest).join(" ") || "none"}`);
