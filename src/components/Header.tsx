import { Link } from "react-router-dom";

import { useContest } from "../app/hooks";
import { HeaderMeta, NAV_LINK, type HeaderMode } from "./HeaderLinks";
import { JudgeLoginLink } from "./JudgeLoginLink";
import { LoginButton } from "./LoginButton";
import type { SortOption } from "./SortMenu";

const PRIMARY_BUTTON =
  "inline-flex items-center rounded-lg bg-flame px-2.5 py-2 text-sm font-semibold leading-none text-ink transition-transform hover:scale-105 sm:px-3.5";

const TITLES: Record<HeaderMode, string> = { gallery: "Gallery", judges: "Judging", results: "Results" };

function HeaderTitle({ mode }: { mode: HeaderMode }) {
  const { contest } = useContest();
  return (
    <span className="min-w-0 truncate font-display text-base font-bold tracking-tight text-neutral-50 sm:text-lg">
      <Link
        to={`/${contest.id}`}
        className="text-flame no-underline transition-colors hover:text-flame-soft hover:no-underline"
      >
        {contest.edition}
      </Link>
      <span className="hidden sm:inline">
        {" "}
        T-Shirt {TITLES[mode]}
      </span>
    </span>
  );
}

function SubmitDesignButton() {
  const { contest } = useContest();
  return (
    <a href={contest.briefUrl} target="_blank" rel="noreferrer" className={PRIMARY_BUTTON}>
      <span className="sm:hidden">Submit</span>
      <span className="hidden sm:inline">Submit Design</span>
    </a>
  );
}

export function Header({
  mode,
  submissionCount,
  sort,
  onSortChange,
}: {
  mode: HeaderMode;
  submissionCount: number;
  sort?: SortOption;
  onSortChange?: (next: SortOption) => void;
}) {
  const { contest } = useContest();
  const base = `/${contest.id}`;
  return (
    <header className="sticky top-0 z-30 border-b border-edge/70 bg-ink/80 backdrop-blur-md">
      <div className="page-shell py-3 sm:py-3.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
            <Link
              to={base}
              className="shrink-0 text-neutral-200 no-underline transition-colors hover:text-flame hover:no-underline"
              aria-label={`${contest.edition} T-Shirt Contest`}
            >
              <img src="/soveng-brandmark.svg" alt="" width={32} height={32} />
            </Link>
            <HeaderTitle mode={mode} />
            <div className="hidden min-w-0 items-center gap-3 border-l border-edge/70 pl-3 sm:flex sm:gap-4 sm:pl-4">
              <HeaderMeta
                mode={mode}
                submissionCount={submissionCount}
                sort={sort}
                onSortChange={onSortChange}
              />
            </div>
          </div>

          <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-3">
            {mode === "gallery" ? (
              <>
                <JudgeLoginLink />
                <SubmitDesignButton />
              </>
            ) : mode === "judges" ? (
              <>
                <Link to={base} className={`${NAV_LINK} hidden sm:inline`}>
                  Gallery
                </Link>
                <LoginButton compact />
              </>
            ) : (
              <>
                <Link to={base} className={`${NAV_LINK} hidden sm:inline`}>
                  Gallery
                </Link>
                <Link to={`${base}/judges`} className={`${NAV_LINK} hidden sm:inline`}>
                  Judging
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-3 border-t border-edge/50 pt-2 sm:hidden">
          {mode === "judges" && (
            <Link to={base} className={NAV_LINK}>
              Gallery
            </Link>
          )}
          {mode === "results" && (
            <>
              <Link to={base} className={NAV_LINK}>
                Gallery
              </Link>
              <Link to={`${base}/judges`} className={NAV_LINK}>
                Judging
              </Link>
            </>
          )}
          <HeaderMeta
            mode={mode}
            submissionCount={submissionCount}
            sort={sort}
            onSortChange={onSortChange}
          />
        </div>
      </div>
    </header>
  );
}
