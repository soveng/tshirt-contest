import { Suspense, useEffect, useState } from "react";
import type { NostrEvent } from "nostr-tools";
import { Navigate, Outlet, useParams } from "react-router-dom";

import { getContest, phase } from "../contests";
import type { Contest } from "../contests/types";
import { loadSnapshot, startLiveIngest } from "../nostr/ingest";
import { ContestContext, type ContestData } from "./hooks";

type Loaded = Omit<ContestData, "contest">;

function ContestProvider({ contest }: { contest: Contest }) {
  const [loaded, setLoaded] = useState<Loaded>({ loadState: "loading", media: {}, deletions: [] });
  const [now] = useState(() => Math.floor(Date.now() / 1000));
  const final = phase(contest, now) === "final";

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
        if (!final) stopLive = startLiveIngest(contest, s.entries, addDeletion);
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
  }, [contest, final]);

  useEffect(() => {
    document.title = `${contest.edition} · ${contest.name}`;
  }, [contest]);

  return (
    <ContestContext.Provider value={{ contest, ...loaded }}>
      <Suspense fallback={<p className="page-shell py-24 font-mono text-sm text-muted">Loading…</p>}>
        <Outlet />
      </Suspense>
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
