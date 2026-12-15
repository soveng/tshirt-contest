import type { ReactNode } from "react";

import { useContest } from "../app/hooks";

/** The heading block at the top of the judging and results pages. */
export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  const { contest } = useContest();
  return (
    <section className="page-shell max-w-2xl pt-8 pb-10 sm:pt-12 sm:pb-12">
      <p className="mb-3 font-mono text-xs tracking-[0.25em] text-flame uppercase">{contest.edition} · Contest</p>
      <h1 className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-neutral-50 sm:text-5xl lg:text-6xl">
        T-Shirt Design <span className="text-flame">{title}</span>
      </h1>
      {children}
    </section>
  );
}
