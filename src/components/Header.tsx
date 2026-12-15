import { Link, NavLink } from "react-router-dom";

import { useContest, useSubmissions } from "../app/hooks";
import { CONTESTS } from "../contests";
import { SERIES_NAME } from "../contests/shared";
import { ExternalLink } from "./ui";
import { entryCount } from "./format";

const LINK = "py-2.5 underline-offset-6 hover:underline";
const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${LINK} underline` : LINK);
const editionClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${LINK} text-bone underline` : `${LINK} hover:text-bone`);
const GAP = "gap-x-[clamp(14px,3vw,48px)]";

/** The soveng.com content-page nav, scoped to one contest. */
export function Header() {
  const { contest, phase } = useContest();
  const count = useSubmissions().length;
  const base = `/${contest.id}`;
  return (
    <header className="label sticky top-0 z-30 flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 border-b border-line bg-ink px-[max(16px,2.5vw)] py-3 max-[720px]:text-[11px] max-[720px]:tracking-[0.03em]">
      <Link to={base} className="flex min-w-0 items-center gap-2.5">
        <img src="/brandmark.svg" alt="" width={350} height={406} className="w-[26px] min-[721px]:w-8" />
        <span className="max-[420px]:sr-only">
          {contest.edition}
          <br />
          {SERIES_NAME}
        </span>
      </Link>
      <div className={`flex flex-wrap items-center ${GAP}`}>
        <nav aria-label="Pages" className={`flex ${GAP}`}>
          <NavLink to={base} end className={linkClass} aria-label={`Gallery, ${entryCount(count)}`}>Gallery <span className="text-dim">{count}</span></NavLink>
          <NavLink to={`${base}/results`} className={linkClass}>Results</NavLink>
          <NavLink to={`${base}/judges`} className={linkClass}>Judging</NavLink>
        </nav>
        <nav aria-label="Editions" className="flex gap-x-3 border-l border-line pl-[clamp(14px,3vw,48px)] text-dim">
          {CONTESTS.map((c) => (
            <NavLink key={c.id} to={`/${c.id}`} aria-current="true" className={editionClass}>
              {c.edition}
            </NavLink>
          ))}
        </nav>
        {phase === "open" && (
          <ExternalLink href={contest.briefUrl} className="border-b pb-[3px] whitespace-nowrap hover:text-red max-sm:hidden">
            Submit
          </ExternalLink>
        )}
      </div>
    </header>
  );
}
