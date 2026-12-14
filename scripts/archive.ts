// What the archive scripts share: the contest argument, snapshot files and the paging rule.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { NostrEvent } from "nostr-tools";

import { getContest } from "../src/contests";
import type { Contest } from "../src/contests/types";
import { emptySnapshot, type Snapshot } from "../src/core/snapshot";

/** The repo root, so the scripts work from any directory. */
export const ROOT = fileURLToPath(new URL("..", import.meta.url));

export function contestFromArgs(): Contest {
  const contest = getContest(process.argv[2]);
  if (!contest) throw new Error(`Unknown contest: ${process.argv[2]}. Pass a contest id such as sec-08.`);
  return contest;
}

const snapshotPath = (contest: string) => `${ROOT}public/data/${contest}.json`;

export async function readSnapshot(contest: string): Promise<Snapshot> {
  const path = snapshotPath(contest);
  return existsSync(path) ? JSON.parse(await readFile(path, "utf8")) : emptySnapshot(contest);
}

export async function writeSnapshot(snapshot: Snapshot): Promise<void> {
  await writeFile(snapshotPath(snapshot.contest), `${JSON.stringify(snapshot, null, 2)}\n`);
}

/**
 * Some relays cap a reply at 100 events. While a page brings an event this filter has not
 * seen, ask again with until set to the page's oldest event. Otherwise stop.
 */
export function nextUntil(page: NostrEvent[], seen: Set<string>): number | undefined {
  if (!page.some((e) => !seen.has(e.id))) return undefined;
  return Math.min(...page.map((e) => e.created_at));
}
