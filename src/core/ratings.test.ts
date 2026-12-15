import type { NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { sec09 } from "../contests/sec-09";
import { toSubmission } from "./entries";
import { parseRating, rankSubmissions, ratingTemplate, scoreSubmissions } from "./ratings";

const [JUDGE_A, JUDGE_B] = sec09.judges;
const NS = sec09.ratingNamespace;
const ENTRY = "e".repeat(64);

function rating(judge: string, stars: number, createdAt = 1, namespace = NS, entry = ENTRY): NostrEvent {
  return {
    id: `${judge.slice(0, 8)}${stars}${createdAt}`,
    pubkey: judge,
    created_at: createdAt,
    kind: 1985,
    tags: [["L", namespace], ["l", String(stars), namespace], ["e", entry]],
    content: "",
    sig: "",
  };
}

function entry(id: string, createdAt = 1) {
  return toSubmission({ id, pubkey: "a".repeat(64), created_at: createdAt, kind: 1, tags: [], content: "", sig: "" }, false);
}

describe("parseRating", () => {
  test("accepts a judge's rating in the contest namespace", () => {
    expect(parseRating(rating(JUDGE_A, 4), sec09)).toEqual({ judge: JUDGE_A, submissionId: ENTRY, stars: 4, createdAt: 1 });
  });

  test("is null for a non-judge", () => {
    expect(parseRating(rating("c".repeat(64), 4), sec09)).toBeNull();
  });

  test("is null for another contest's namespace", () => {
    expect(parseRating(rating(JUDGE_A, 4, 1, "io.sovereignengineering.tshirt"), sec09)).toBeNull();
  });

  test("is null for 0 and 6 stars", () => {
    expect(parseRating(rating(JUDGE_A, 0), sec09)).toBeNull();
    expect(parseRating(rating(JUDGE_A, 6), sec09)).toBeNull();
  });
});

describe("scoreSubmissions", () => {
  test("keeps each judge's latest rating and averages across judges", () => {
    const scores = scoreSubmissions([rating(JUDGE_A, 5, 2), rating(JUDGE_A, 1, 1), rating(JUDGE_B, 4)], sec09);
    expect(scores.get(ENTRY)).toEqual({ average: 4.5, count: 2, byJudge: { [JUDGE_A]: 5, [JUDGE_B]: 4 } });
  });
});

describe("rankSubmissions", () => {
  test("ties share a rank and the next rank skips", () => {
    const [x, y, z, unrated] = ["1", "2", "3", "4"].map((d) => d.repeat(64));
    const events = [
      rating(JUDGE_A, 5, 1, NS, x), rating(JUDGE_B, 4, 1, NS, x),
      rating(JUDGE_A, 4, 1, NS, y), rating(JUDGE_B, 5, 1, NS, y),
      rating(JUDGE_A, 3, 1, NS, z),
    ];
    const ranked = rankSubmissions([x, y, z, unrated].map((id) => entry(id)), scoreSubmissions(events, sec09));
    expect(ranked.map((r) => [r.submission.id, r.rank])).toEqual([[x, 1], [y, 1], [z, 3]]);
  });
});

describe("ratingTemplate", () => {
  test("labels the entry and its author in the contest namespace", () => {
    const template = ratingTemplate(entry(ENTRY), 4, sec09, 100);
    expect(template.kind).toBe(1985);
    expect(template.created_at).toBe(100);
    expect(template.tags).toEqual(
      expect.arrayContaining([["L", NS], ["l", "4", NS], ["e", ENTRY], ["p", "a".repeat(64)]]),
    );
  });
});
