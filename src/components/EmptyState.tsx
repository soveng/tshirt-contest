import type { ReactNode } from "react";

/** A plain message where a list would be. */
export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="max-w-[42ch] border-t border-line pt-8 text-dim">{children}</div>;
}
