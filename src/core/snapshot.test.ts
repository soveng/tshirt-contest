import { finalizeEvent, generateSecretKey, type NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { emptySnapshot, mergeSnapshot, validEvents, type Snapshot } from "./snapshot";

const key = generateSecretKey();

function signed(kind: number, createdAt: number, content = ""): NostrEvent {
  // A JSON round trip drops the verified flag that finalizeEvent caches on the object.
  return JSON.parse(JSON.stringify(finalizeEvent({ kind, created_at: createdAt, tags: [], content }, key)));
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
});

describe("validEvents", () => {
  test("drops an event whose content was changed after signing", () => {
    const tampered = { ...a, content: "changed" };
    expect(validEvents([a, tampered])).toEqual([a]);
  });
});
