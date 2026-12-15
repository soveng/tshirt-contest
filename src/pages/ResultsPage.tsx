import { useLeaderboard } from "../app/hooks";
import { Header } from "../components/Header";
import { JudgesSkeleton, LoadGate } from "../components/LoadingState";
import { PageIntro } from "../components/PageIntro";
import { ResultsList } from "../components/ResultsList";
import { WinnersPodium } from "../components/WinnersPodium";

function ResultsIntro() {
  return (
    <PageIntro title="Results">
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
        Ranked by average judge score. Scores update as judges rate entries on Nostr.
      </p>
    </PageIntro>
  );
}

function ResultsEmptyState() {
  return (
    <div className="page-shell max-w-xl py-24">
      <img src="/flame.svg" alt="" width={40} height={40} className="mb-4 opacity-60" />
      <p className="text-neutral-300">No ratings yet.</p>
      <p className="mt-2 text-sm text-muted">
        Results appear once judges start rating entries. Check back after judging begins.
      </p>
    </div>
  );
}

export function ResultsPage() {
  const leaderboard = useLeaderboard();
  const winners = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-full">
      <Header mode="results" submissionCount={leaderboard.length} />
      <ResultsIntro />

      <main className="page-shell max-w-6xl pb-24">
        <LoadGate skeleton={<JudgesSkeleton />} empty={<ResultsEmptyState />} isEmpty={leaderboard.length === 0}>
          <div className="flex flex-col gap-12 sm:gap-16">
            <WinnersPodium items={winners} />
            {rest.length > 0 && (
              <section>
                <h2 className="mb-4 font-mono text-xs tracking-[0.2em] text-muted uppercase">
                  Rest of the field
                </h2>
                <ResultsList items={rest} />
              </section>
            )}
          </div>
        </LoadGate>
      </main>
    </div>
  );
}
