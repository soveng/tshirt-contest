import { useState } from "react";

import { useActiveAccount, useContest, useIsJudge, useScores, useSubmissions } from "../app/hooks";
import { EmptyState } from "../components/EmptyState";
import { LoadGate } from "../components/LoadingState";
import { LoginButton } from "../components/LoginButton";
import { PageIntro } from "../components/PageIntro";
import { SubmissionCard } from "../components/SubmissionCard";
import { Toggle } from "../components/ui";

type Filter = "all" | "unrated" | "rated";

export function JudgesPage() {
  const { phase } = useContest();
  const account = useActiveAccount();
  const isJudge = useIsJudge();
  const submissions = useSubmissions();
  const scores = useScores();
  const [filter, setFilter] = useState<Filter>("all");

  const myRating = (id: string) => (account ? scores.get(id)?.byJudge[account.pubkey] : undefined);
  const unrated = submissions.filter((s) => myRating(s.id) === undefined).length;
  const shown =
    !isJudge || filter === "all"
      ? submissions
      : submissions.filter((s) => (myRating(s.id) === undefined) === (filter === "unrated"));
  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: `All ${submissions.length}` },
    { value: "unrated", label: `Unrated ${unrated}` },
    { value: "rated", label: `Rated ${submissions.length - unrated}` },
  ];

  return (
    <>
      <PageIntro title="Judging" lead={`Ratings are public, signed Nostr events. ${phase === "final" ? "This contest is final. Ratings are read-only." : "Judges rate each entry from one to five stars."}`}>
        <LoginButton />
      </PageIntro>
      {isJudge && (
        <div className="mb-8 border-t border-line pt-6">
          <Toggle options={filters} value={filter} onChange={setFilter} />
        </div>
      )}
      <LoadGate empty={<EmptyState>No entries to show here.</EmptyState>} isEmpty={shown.length === 0}>
        <div className="flex flex-col gap-16">
          {shown.map((s) => (
            <SubmissionCard key={s.id} submission={s} isJudge={isJudge} myRating={myRating(s.id)} />
          ))}
        </div>
      </LoadGate>
    </>
  );
}
