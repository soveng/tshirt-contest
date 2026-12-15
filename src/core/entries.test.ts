import { finalizeEvent, generateSecretKey, getPublicKey, type NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { sec09 } from "../contests/sec-09";
import { OFFICIAL_PUBKEY } from "../contests/shared";
import type { Contest } from "../contests/types";
import { entryFilters, isEntry, listSubmissions } from "./entries";

const AUTHOR = "a".repeat(64);
const IMAGE = "https://img.example/shirt.png";
const and: Contest = { ...sec09, include: [], exclude: [] };
const or: Contest = { ...and, entryRule: "hashtag-or-mention" };

function note(overrides: Partial<NostrEvent> = {}): NostrEvent {
  return {
    id: "e".repeat(64),
    pubkey: AUTHOR,
    created_at: and.opensAt + 60,
    kind: 1,
    tags: [["t", "soveng"], ["p", OFFICIAL_PUBKEY]],
    content: `My design ${IMAGE}`,
    sig: "",
    ...overrides,
  };
}

const hashtagOnly = note({ tags: [["t", "soveng"]] });

describe("entry rule", () => {
  test("and rule accepts mention, hashtag and image", () => {
    expect(isEntry(note(), and)).toBe(true);
  });

  test("and rule rejects hashtag without mention", () => {
    expect(isEntry(hashtagOnly, and)).toBe(false);
  });

  test("and rule rejects mention without hashtag, as in a plain reply", () => {
    expect(isEntry(note({ tags: [["p", OFFICIAL_PUBKEY]] }), and)).toBe(false);
  });

  test("or rule accepts hashtag only", () => {
    expect(isEntry(hashtagOnly, or)).toBe(true);
  });

  test("content-only #sovEng counts, and so does a t tag in another case", () => {
    expect(isEntry(note({ tags: [["p", OFFICIAL_PUBKEY]], content: `#sovEng ${IMAGE}` }), and)).toBe(true);
    expect(isEntry(note({ tags: [["t", "SOVENG"], ["p", OFFICIAL_PUBKEY]] }), and)).toBe(true);
  });
});

describe("window and lists", () => {
  test("closesAt is inclusive and closesAt + 1 is not", () => {
    expect(isEntry(note({ created_at: and.closesAt }), and)).toBe(true);
    expect(isEntry(note({ created_at: and.closesAt + 1 }), and)).toBe(false);
  });

  test("include overrides the rule but not the window", () => {
    const untagged = note({ tags: [] });
    expect(isEntry(untagged, { ...and, include: [untagged.id] })).toBe(true);
    const late = note({ tags: [], created_at: and.closesAt + 1 });
    expect(isEntry(late, { ...and, include: [late.id] })).toBe(false);
  });

  test("exclude beats rule", () => {
    expect(isEntry(note(), { ...and, exclude: [note().id] })).toBe(false);
  });

  test("official author is never an entry, nor is an excluded author", () => {
    expect(isEntry(note({ pubkey: OFFICIAL_PUBKEY }), and)).toBe(false);
    expect(isEntry(note(), { ...and, excludeAuthors: [AUTHOR] })).toBe(false);
  });

  test("no image or a video is not an entry", () => {
    expect(isEntry(note({ content: "My design" }), and)).toBe(false);
    expect(isEntry(note({ content: `${IMAGE} https://img.example/clip.mp4` }), and)).toBe(false);
  });
});

describe("listSubmissions", () => {
  const authorKey = generateSecretKey();
  const entry = note({ pubkey: getPublicKey(authorKey) });
  const deletion = (key: Uint8Array) =>
    finalizeEvent({ kind: 5, created_at: entry.created_at + 1, tags: [["e", entry.id]], content: "" }, key);
  const deletedFlags = (deletions: NostrEvent[]) => listSubmissions([entry], deletions, and).map((s) => s.deleted);

  test("keeps an entry its author deleted and marks it", () => {
    expect(deletedFlags([deletion(authorKey)])).toEqual([true]);
  });

  test("ignores a deletion signed by someone else", () => {
    expect(deletedFlags([deletion(generateSecretKey())])).toEqual([false]);
  });

  test("ignores a deletion whose signature does not match", () => {
    // JSON drops the cached verification that finalizeEvent attaches, as relay events lack it.
    const forged = { ...JSON.parse(JSON.stringify(deletion(generateSecretKey()))), pubkey: entry.pubkey };
    expect(deletedFlags([forged])).toEqual([false]);
  });

  test("drops notes that are not entries and lists the newest first", () => {
    const newer = note({ id: "f".repeat(64), created_at: entry.created_at + 1 });
    const ids = listSubmissions([entry, hashtagOnly, newer], [], and).map((s) => s.id);
    expect(ids).toEqual([newer.id, entry.id]);
  });
});

describe("entryFilters", () => {
  test("and rule is one #p filter over the window", () => {
    expect(entryFilters(and)).toEqual([
      { kinds: [1], "#p": [OFFICIAL_PUBKEY], since: and.opensAt, until: and.closesAt },
    ]);
  });

  test("or rule adds a #t filter in three cases and include adds an ids filter", () => {
    const filters = entryFilters({ ...or, include: ["c".repeat(64)] });
    expect(filters.slice(1)).toEqual([
      { kinds: [1], "#t": ["soveng", "SovEng", "SOVENG"], since: or.opensAt, until: or.closesAt },
      { ids: ["c".repeat(64)] },
    ]);
  });
});
