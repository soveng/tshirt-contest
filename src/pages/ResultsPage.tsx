import { useContest, useLeaderboard } from "../app/hooks";
import { EmptyState } from "../components/EmptyState";
import { LoadGate } from "../components/LoadingState";
import { PageIntro } from "../components/PageIntro";
import { ResultsList } from "../components/ResultsList";
import { WinnersPodium } from "../components/WinnersPodium";

export function ResultsPage() {
  const { phase } = useContest();
  const leaderboard = useLeaderboard();
  const lead =
    phase === "final"
      ? "The final ranking, by the average of each judge's latest rating. Equal averages share a place."
      : "Standings so far, by the average of each judge's latest rating. They change as the judges rate more entries.";
  const rest = leaderboard.slice(3);

  return (
    <>
      <PageIntro title="Results" lead={lead} />
      <LoadGate empty={<EmptyState>No ratings yet. Results appear here once the judges start rating entries.</EmptyState>} isEmpty={leaderboard.length === 0}>
        <WinnersPodium items={leaderboard.slice(0, 3)} />
        {rest.length > 0 && (
          <section className="mt-20">
            <h2 className="label mb-4 text-dim">Everyone else</h2>
            <ResultsList items={rest} />
          </section>
        )}
      </LoadGate>
    </>
  );
}
