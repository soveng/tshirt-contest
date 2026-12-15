import { finalizeEvent, generateSecretKey, getPublicKey, type NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { sec09 } from "../contests/sec-09";
import { OFFICIAL_PUBKEY } from "../contests/shared";
import {
  buildSnapshot,
  emptySnapshot,
  mergeSnapshot,
  previewEntries,
  ratedButMissing,
  unstoredImages,
  relatedFilters,
  validEvents,
  type Snapshot,
} from "./snapshot";

const key = generateSecretKey();

function signed(kind: number, createdAt: number, content = "", tags: string[][] = []): NostrEvent {
  // A JSON round trip drops the verified flag that finalizeEvent caches on the object.
  return JSON.parse(JSON.stringify(finalizeEvent({ kind, created_at: createdAt, tags, content }, key)));
}

function snapshot(parts: Partial<Snapshot>): Snapshot {
  return { ...emptySnapshot("test"), ...parts };
}

const [a, b, c] = [signed(1, 1, "a"), signed(1, 2, "b"), signed(1, 3, "c")];
const media = (url: string) => ({ [url]: { sha256: "f".repeat(64), full: "/f.webp", thumb: "/f-t.webp", width: 1, height: 1 } });

describe("mergeSnapshot", () => {
  test("keeps previous entries and dedupes by id", () => {
    const merged = mergeSnapshot(snapshot({ entries: [a, b] }), snapshot({ entries: [b, c] }));
    expect(merged.entries.map((e) => e.id)).toEqual([a.id, b.id, c.id]);
  });

  test("keeps the newest profile per pubkey", () => {
    const [old, current] = [signed(0, 1, '{"name":"old"}'), signed(0, 2, '{"name":"new"}')];
    const merged = mergeSnapshot(snapshot({ profiles: [current] }), snapshot({ profiles: [old] }));
    expect(merged.profiles).toEqual([current]);
  });

  test("on a created_at tie keeps the profile with the lowest id", () => {
    const [x, y] = [signed(0, 5, '{"name":"x"}'), signed(0, 5, '{"name":"y"}')];
    const lowest = x.id < y.id ? x : y;
    expect(mergeSnapshot(snapshot({ profiles: [x] }), snapshot({ profiles: [y] })).profiles).toEqual([lowest]);
    expect(mergeSnapshot(snapshot({ profiles: [y] }), snapshot({ profiles: [x] })).profiles).toEqual([lowest]);
  });

  test("keeps previous media", () => {
    const merged = mergeSnapshot(snapshot({ media: media("https://x/1.png") }), snapshot({ media: media("https://x/2.png") }));
    expect(Object.keys(merged.media).sort()).toEqual(["https://x/1.png", "https://x/2.png"]);
  });

  test("output order is deterministic", () => {
    const tie = signed(1, 2, "tie");
    const once = mergeSnapshot(snapshot({ entries: [c, tie, a] }), snapshot({ entries: [b] }));
    const again = mergeSnapshot(snapshot({ entries: [b, a] }), snapshot({ entries: [tie, c] }));
    expect(once.entries).toEqual(again.entries);
    expect(once.entries.map((e) => e.created_at)).toEqual([1, 2, 2, 3]);
    const [m1, m2] = [media("https://x/1.png"), media("https://x/2.png")];
    const forward = mergeSnapshot(snapshot({ media: m1 }), snapshot({ media: m2 }));
    const backward = mergeSnapshot(snapshot({ media: m2 }), snapshot({ media: m1 }));
    expect(JSON.stringify(forward)).toBe(JSON.stringify(backward));
  });

  test("writes event fields in one order whatever order a relay sent", () => {
    const reordered = { sig: a.sig, tags: a.tags, content: a.content, kind: a.kind, created_at: a.created_at, pubkey: a.pubkey, id: a.id };
    const stored = mergeSnapshot(snapshot({ entries: [reordered] }), snapshot({}));
    expect(Object.keys(stored.entries[0])).toEqual(["id", "pubkey", "created_at", "kind", "tags", "content", "sig"]);
  });
});

describe("validEvents", () => {
  test("drops an event whose content was changed after signing", () => {
    const tampered = { ...a, content: "changed" };
    expect(validEvents([a, tampered])).toEqual([a]);
  });
});

describe("building a snapshot", () => {
  const contest = { ...sec09, include: [], exclude: [] };
  const entryTags = [["t", "soveng"], ["p", OFFICIAL_PUBKEY]];
  const entry = signed(1, contest.opensAt + 1, "https://img.example/shirt.png", entryTags);
  const chatter = signed(1, contest.opensAt + 2, "no image", entryTags);

  test("relatedFilters asks for contest ratings, author deletions and profiles", () => {
    expect(relatedFilters(contest, [entry])).toEqual([
      { kinds: [1985], authors: contest.judges, "#L": [contest.ratingNamespace] },
      { kinds: [5], authors: [entry.pubkey], "#e": [entry.id] },
      { kinds: [0], authors: [entry.pubkey, ...contest.judges] },
    ]);
  });

  test("relatedFilters asks only for judge profiles before there are entries", () => {
    expect(relatedFilters(contest, [])).toEqual([
      { kinds: [1985], authors: contest.judges, "#L": [contest.ratingNamespace] },
      { kinds: [0], authors: contest.judges },
    ]);
  });

  test("buildSnapshot keeps valid entries and sorts the rest by kind", () => {
    const [profile, deletion, rating] = [signed(0, 1), signed(5, 2), signed(1985, 3)];
    const forge = (e: NostrEvent) => ({ ...e, content: `${e.content} forged` });
    const related = [profile, deletion, rating, forge(profile), forge(rating)];
    const built = buildSnapshot(contest, [entry, chatter, forge(entry)], related);
    expect(built).toEqual({ ...emptySnapshot(contest.id), entries: [entry], profiles: [profile], deletions: [deletion], ratings: [rating] });
  });

  test("ratedButMissing lists rated ids that are neither stored nor excluded", () => {
    const [stored, missing, excluded] = ["1", "2", "3"].map((d) => d.repeat(64));
    const ratings = [stored, missing, excluded].map((id, i) => ({
      ...signed(1985, i),
      pubkey: contest.judges[0],
      tags: [["L", contest.ratingNamespace], ["l", "3", contest.ratingNamespace], ["e", id]],
    }));
    const archive = snapshot({ entries: [{ ...entry, id: stored }], ratings });
    expect(ratedButMissing(archive, { ...contest, exclude: [excluded] })).toEqual([missing]);
  });
});

describe("previewEntries", () => {
  const contest = { ...sec09, include: [], exclude: [], judges: [getPublicKey(key)] };
  const entryTags = [["t", "soveng"], ["p", OFFICIAL_PUBKEY]];
  const entries = [1, 2, 3, 4, 5].map((t) => signed(1, contest.opensAt + t, `https://img.example/${t}.png`, entryTags));
  const rate = (e: NostrEvent, stars: number) =>
    signed(1985, contest.opensAt + 9, "", [["L", contest.ratingNamespace], ["l", String(stars), contest.ratingNamespace], ["e", e.id]]);

  test("shows the three oldest entries and skips a note excluded after it was archived", () => {
    const archive = snapshot({ entries });
    expect(previewEntries(archive, { ...contest, exclude: [entries[0].id] })).toEqual(entries.slice(1, 4));
  });

  test("shows the podium once results are published", () => {
    const ratings = [rate(entries[0], 2), rate(entries[1], 5), rate(entries[2], 4), rate(entries[3], 3)];
    const archive = snapshot({ entries, ratings });
    expect(previewEntries(archive, { ...contest, resultsPublished: true })).toEqual([entries[1], entries[2], entries[3]]);
  });
});

describe("unstoredImages", () => {
  test("lists entry images without a stored copy, once each", () => {
    const stored = "https://img.example/stored.png";
    const fresh = "https://img.example/fresh.png";
    const entries = [signed(1, 1, `${stored} ${fresh}`), signed(1, 2, fresh)];
    expect(unstoredImages(snapshot({ entries, media: media(stored) }))).toEqual([fresh]);
  });
});
