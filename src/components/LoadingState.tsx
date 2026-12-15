import type { ReactNode } from "react";

import { useContest } from "../app/hooks";

function Skeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading entries">
      {[0, 1, 2].map((i) => (
        <div key={i} className="aspect-[4/5] animate-pulse border border-line bg-panel" />
      ))}
    </div>
  );
}

/** A skeleton until the snapshot loads, an error if it fails, then empty or the content. */
export function LoadGate({ empty, isEmpty, children }: { empty: ReactNode; isEmpty: boolean; children: ReactNode }) {
  const { loadState } = useContest();
  if (loadState === "loading") return <Skeleton />;
  if (loadState === "error") {
    return <p className="max-w-[42ch]">The contest archive did not load. Reload the page to try again.</p>;
  }
  return isEmpty ? empty : children;
}
