import type { EventTemplate, NostrEvent } from "nostr-tools";

import type { Contest } from "../contests/types";
import type { Submission } from "./entries";

export interface JudgeRating {
  judge: string;
  submissionId: string;
  stars: number;
  createdAt: number;
}

export interface SubmissionScore {
  /** Mean of each judge's latest rating, or null when unrated. */
  average: number | null;
  count: number;
  /** Latest stars per judge pubkey. */
  byJudge: Record<string, number>;
}

export interface Ranked {
  submission: Submission;
  score: SubmissionScore;
  rank: number;
}

const MIN_STARS = 1;
export const MAX_STARS = 5;

function isStars(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_STARS && value <= MAX_STARS;
}

function labelTag(event: NostrEvent, ns: string): string[] | undefined {
  const scoped = event.tags.some((t) => t[0] === "L" && t[1] === ns);
  return scoped ? event.tags.find((t) => t[0] === "l" && t[2] === ns) : undefined;
}

/** A NIP-32 label from a judge of this contest, or null. */
export function parseRating(event: NostrEvent, c: Contest): JudgeRating | null {
  if (event.kind !== 1985 || !c.judges.includes(event.pubkey)) return null;
  const label = labelTag(event, c.ratingNamespace);
  const submissionId = event.tags.find((t) => t[0] === "e")?.[1];
  const stars = Number(label?.[1]);
  if (!submissionId || !isStars(stars)) return null;
  return { judge: event.pubkey, submissionId, stars, createdAt: event.created_at };
}

function latestRatings(events: NostrEvent[], c: Contest): JudgeRating[] {
  const latest = new Map<string, JudgeRating>();
  for (const rating of events.map((e) => parseRating(e, c))) {
    if (!rating) continue;
    const key = `${rating.submissionId}:${rating.judge}`;
    const prev = latest.get(key);
    if (!prev || rating.createdAt > prev.createdAt) latest.set(key, rating);
  }
  return [...latest.values()];
}

/** Scores per entry id from each judge's latest rating. */
export function scoreSubmissions(events: NostrEvent[], c: Contest): Map<string, SubmissionScore> {
  const byEntry = new Map<string, Record<string, number>>();
  for (const r of latestRatings(events, c)) {
    byEntry.set(r.submissionId, { ...byEntry.get(r.submissionId), [r.judge]: r.stars });
  }
  return new Map(
    [...byEntry].map(([id, byJudge]) => {
      const stars = Object.values(byJudge);
      return [id, { average: stars.reduce((a, b) => a + b, 0) / stars.length, count: stars.length, byJudge }];
    }),
  );
}

/**
 * Rated entries, best first: by average, then judge count, then newest.
 * Equal averages share a rank and the next rank skips (1, 1, 3).
 */
export function rankSubmissions(subs: Submission[], scores: Map<string, SubmissionScore>): Ranked[] {
  const rated = subs.flatMap((submission) => {
    const score = scores.get(submission.id);
    return score ? [{ submission, score }] : [];
  });
  // scoreSubmissions only stores rated entries, so every average here is a number.
  rated.sort(
    (a, b) =>
      b.score.average! - a.score.average! ||
      b.score.count - a.score.count ||
      b.submission.createdAt - a.submission.createdAt,
  );
  return rated.map((item) => {
    const first = rated.findIndex((other) => other.score.average === item.score.average);
    return { ...item, rank: first + 1 };
  });
}

export function ratingTemplate(s: Submission, stars: number, c: Contest, now: number): EventTemplate {
  return {
    kind: 1985,
    created_at: now,
    content: "",
    tags: [
      ["L", c.ratingNamespace],
      ["l", String(stars), c.ratingNamespace],
      ["e", s.id],
      ["p", s.pubkey],
      ["t", c.hashtag.toLowerCase()],
      ["alt", `Rated a #${c.hashtag} t-shirt entry ${stars}/${MAX_STARS}`],
    ],
  };
}
