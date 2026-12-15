import { Suspense, useEffect, useState } from "react";
import type { NostrEvent } from "nostr-tools";
import { Navigate, Outlet, useParams } from "react-router-dom";

import { getContest, phase } from "../contests";
import type { Contest } from "../contests/types";
import { Header } from "../components/Header";
import { Meta } from "../components/ui";
import { loadSnapshot, startLiveIngest } from "../nostr/ingest";
import { ContestContext, type ContestData } from "./hooks";

type Loaded = Omit<ContestData, "contest" | "phase">;

function ContestProvider({ contest }: { contest: Contest }) {
  const [loaded, setLoaded] = useState<Loaded>({ loadState: "loading", media: {}, deletions: [] });
  const [now] = useState(() => Math.floor(Date.now() / 1000));
  const current = phase(contest, now);

  useEffect(() => {
    let cancelled = false;
    let stopLive = () => {};
    // Every relay sends the same deletion, and the snapshot may hold it already.
    const addDeletion = (d: NostrEvent) =>
      setLoaded((l) => (l.deletions.some((x) => x.id === d.id) ? l : { ...l, deletions: [...l.deletions, d] }));
    loadSnapshot(contest).then(
      (s) => {
        if (cancelled) return;
        setLoaded({ loadState: "ready", media: s.media, deletions: s.deletions });
        if (current !== "final") stopLive = startLiveIngest(contest, s.entries, addDeletion);
      },
      (error: unknown) => {
        console.error(error);
        if (!cancelled) setLoaded((l) => ({ ...l, loadState: "error" }));
      },
    );
    return () => {
      cancelled = true;
      stopLive();
    };
  }, [contest, current]);

  useEffect(() => {
    document.title = `${contest.edition} · ${contest.name}`;
  }, [contest]);

  return (
    <ContestContext.Provider value={{ contest, phase: current, ...loaded }}>
      <Header />
      <main className="shell pt-16 pb-24 sm:pt-24">
        <Suspense fallback={<Meta>Loading…</Meta>}>
          <Outlet />
        </Suspense>
      </main>
    </ContestContext.Provider>
  );
}

/** The route element for /:contestId and its pages. An unknown id goes to the home page. */
export function ContestRoute() {
  const contest = getContest(useParams().contestId ?? "");
  if (!contest) return <Navigate to="/" replace />;
  // The key resets loaded data when the route moves to another contest.
  return <ContestProvider key={contest.id} contest={contest} />;
}
