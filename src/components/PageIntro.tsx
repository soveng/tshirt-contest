import type { ReactNode } from "react";

import { useContest } from "../app/hooks";
import { SERIES_NAME } from "../contests/shared";

/** The soveng.com page hero: red kicker, serif title, dim lead, then any actions. */
export function PageIntro({ title, lead, children }: { title: string; lead: ReactNode; children?: ReactNode }) {
  const { contest } = useContest();
  return (
    <header className="mb-16 sm:mb-20">
      <p className="label text-red normal-case">
        {contest.edition} / {SERIES_NAME}
      </p>
      <h1 className="my-6 text-h1 leading-[0.95] tracking-[-0.045em]">{title}</h1>
      <p className="max-w-[42ch] text-lead text-dim">{lead}</p>
      {children}
    </header>
  );
}
