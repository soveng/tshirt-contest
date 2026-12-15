import { createContext, useContext, useMemo } from "react";
import type { NostrEvent } from "nostr-tools";
import { use$ } from "applesauce-react/hooks";

import type { Contest, Phase } from "../contests/types";
import { entryFilters, listSubmissions, type Submission } from "../core/entries";
import type { MediaMap } from "../core/media";
import { rankSubmissions, scoreSubmissions, type Ranked, type SubmissionScore } from "../core/ratings";
import { accounts, eventStore } from "../nostr/client";

/** The snapshot alone decides readiness. Live events only add to it. */
type LoadState = "loading" | "ready" | "error";

export interface ContestData {
  contest: Contest;
  phase: Phase;
  loadState: LoadState;
  media: MediaMap;
  deletions: NostrEvent[];
}

export const ContestContext = createContext<ContestData | null>(null);

export function useContest(): ContestData {
  const data = useContext(ContestContext);
  if (!data) throw new Error("useContest needs a ContestProvider above it");
  return data;
}

/** The currently active account, or undefined when logged out */
export function useActiveAccount() {
  return use$(accounts.active$);
}

/** Is the logged-in user one of this contest's judges */
export function useIsJudge(): boolean {
  const account = useActiveAccount();
  const { contest } = useContest();
  return !!account && contest.judges.includes(account.pubkey);
}

/** Reactive profile content for a pubkey */
export function useProfile(pubkey: string | undefined) {
  return use$(() => (pubkey ? eventStore.profile(pubkey) : undefined), [pubkey]);
}

/** This contest's entries newest first, with author deletions marked. */
export function useSubmissions(): Submission[] {
  const { contest, deletions } = useContest();
  const notes = use$(() => eventStore.timeline(entryFilters(contest)), [contest]);
  return useMemo(() => listSubmissions(notes ?? [], deletions, contest), [notes, deletions, contest]);
}

/** Per-entry judge scores from this contest's rating labels. */
export function useScores(): Map<string, SubmissionScore> {
  const { contest } = useContest();
  const ratings = use$(
    () => eventStore.timeline({ kinds: [1985], authors: contest.judges, "#L": [contest.ratingNamespace] }),
    [contest],
  );
  return useMemo(() => scoreSubmissions(ratings ?? [], contest), [ratings, contest]);
}

/** Rated entries by score, ties sharing a rank. */
export function useLeaderboard(): Ranked[] {
  const submissions = useSubmissions();
  const scores = useScores();
  return useMemo(() => rankSubmissions(submissions, scores), [submissions, scores]);
}
