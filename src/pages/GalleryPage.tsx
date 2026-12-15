import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { useContest, useSubmissions } from "../app/hooks";
import type { ContestData } from "../app/hooks";
import { randomGalleryOrder } from "../app/gallery-order";
import { EmptyState } from "../components/EmptyState";
import { deadlineDay, entryCount } from "../components/format";
import { GalleryCard } from "../components/GalleryCard";
import { LoadGate } from "../components/LoadingState";
import { PageIntro } from "../components/PageIntro";
import { BUTTON, ExternalLink, Meta, Toggle } from "../components/ui";

type Sort = "newest" | "oldest" | "random";

const SORTS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "random", label: "Random" },
];

function shuffle<T>(items: T[]): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function lead({ contest, phase }: ContestData): ReactNode {
  const closed = deadlineDay(contest.closesAt);
  if (phase === "open") return `Every entry posted so far. Submit yours by ${closed}.`;
  if (phase === "judging") return `Entries closed on ${closed}. The judges are rating them now.`;
  return `Entries closed on ${closed}. The results are in.`;
}

function howToEnter({ contest }: ContestData): string {
  const join = contest.entryRule === "hashtag-and-mention" ? "and" : "or";
  return `Post a mockup on Nostr with #${contest.hashtag} ${join} tag the Sovereign Engineering account.`;
}

export function GalleryPage() {
  const data = useContest();
  const submissions = useSubmissions();
  const [sort, setSort] = useState<Sort>("newest");
  const [randomIds, setRandomIds] = useState<string[]>([]);
  const ordered = sort === "oldest" ? [...submissions].reverse()
    : sort === "random" ? randomGalleryOrder(submissions, randomIds) : submissions;
  if (sort === "random" && ordered.length > randomIds.length) {
    setRandomIds(ordered.map((s) => s.id));
  }

  function pickSort(next: Sort) {
    if (next === "random") setRandomIds(shuffle(submissions).map((s) => s.id));
    setSort(next);
  }

  return (
    <>
      <PageIntro title={data.contest.name} lead={lead(data)}>
        {data.phase === "open" && (
          <ExternalLink href={data.contest.briefUrl} className={`${BUTTON} mt-8`}>How to enter</ExternalLink>
        )}
        {data.phase === "final" && (
          <Link to={`/${data.contest.id}/results`} className={`${BUTTON} mt-8`}>See the results</Link>
        )}
      </PageIntro>
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-6">
        <Meta>{entryCount(submissions.length)}</Meta>
        <Toggle options={SORTS} value={sort} onChange={pickSort} />
      </div>
      <LoadGate empty={<EmptyState>{data.phase === "open" ? `No entries yet. ${howToEnter(data)}` : "No entries."}</EmptyState>} isEmpty={submissions.length === 0}>
        <div className="columns-1 gap-6 *:mb-10 sm:columns-2 lg:columns-3">
          {ordered.map((s) => (
            <GalleryCard key={s.id} submission={s} />
          ))}
        </div>
      </LoadGate>
    </>
  );
}
