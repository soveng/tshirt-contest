import { useState } from "react";

import { useActiveAccount, useIsJudge, useScores, useSubmissions } from "../app/hooks";
import { EmptyState } from "../components/EmptyState";
import { Header } from "../components/Header";
import { JudgesSkeleton, LoadGate } from "../components/LoadingState";
import { PageIntro } from "../components/PageIntro";
import { SubmissionCard } from "../components/SubmissionCard";

type FilterMode = "all" | "unrated" | "rated";

function JudgesIntro({ unratedCount, filter, onFilterChange }: {
  unratedCount: number;
  filter: FilterMode;
  onFilterChange: (f: FilterMode) => void;
}) {
  return (
    <PageIntro title="Judging">
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
        Rate each entry from one to five stars. Your votes are signed to Nostr and scoped to this
        contest; other judges&apos; ratings stay hidden from you.
      </p>
      {unratedCount > 0 && (
        <p className="mt-3 font-mono text-sm text-flame-soft">
          {unratedCount} {unratedCount === 1 ? "entry" : "entries"} unrated
        </p>
      )}
      <div className="mt-4 flex gap-1.5">
        {(["all", "unrated", "rated"] as FilterMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onFilterChange(mode)}
            className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
              filter === mode
                ? "bg-flame text-ink"
                : "bg-panel-2 text-muted hover:text-neutral-200"
            }`}
          >
            {mode === "all" ? "All" : mode === "unrated" ? `Unrated${unratedCount > 0 ? ` (${unratedCount})` : ""}` : "Rated"}
          </button>
        ))}
      </div>
    </PageIntro>
  );
}

export function JudgesPage() {
  const account = useActiveAccount();
  const isJudge = useIsJudge();
  const submissions = useSubmissions();
  const scores = useScores();
  const [filter, setFilter] = useState<FilterMode>("all");

  const myRating = (id: string) => (account ? scores.get(id)?.byJudge[account.pubkey] : undefined);
  const unratedCount = account ? submissions.filter((s) => myRating(s.id) === undefined).length : 0;
  const shown =
    !account || filter === "all"
      ? submissions
      : submissions.filter((s) => (myRating(s.id) === undefined) === (filter === "unrated"));

  return (
    <div className="min-h-full">
      <Header mode="judges" submissionCount={shown.length} />
      <JudgesIntro unratedCount={unratedCount} filter={filter} onFilterChange={setFilter} />

      <main className="page-shell max-w-6xl pb-24">
        <LoadGate skeleton={<JudgesSkeleton />} empty={<EmptyState />} isEmpty={shown.length === 0}>
          <div className="flex flex-col gap-16 sm:gap-20">
            {shown.map((submission, index) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                index={index}
                isJudge={isJudge}
                myRating={myRating(submission.id)}
              />
            ))}
          </div>
        </LoadGate>
      </main>
    </div>
  );
}
