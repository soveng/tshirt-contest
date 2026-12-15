import type { Ranked } from "../core/ratings";
import { Author } from "./Author";
import { EntryDateLink } from "./EntryDateLink";
import { EntryImage } from "./EntryImage";
import { ResultsScore } from "./ResultsScore";

export function ResultsList({ items }: { items: Ranked[] }) {
  if (items.length === 0) return null;

  return (
    <ol className="divide-y divide-edge/70 rounded-xl border border-edge bg-panel-2">
      {items.map((item) => {
        const { submission, score, rank } = item;

        return (
          <li
            key={submission.id}
            className="flex items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-3.5"
          >
            <span className="w-6 shrink-0 text-center font-mono text-sm text-muted">{rank}</span>
            <EntryImage
              url={submission.images[0]}
              size="thumb"
              className="h-12 w-12 shrink-0 rounded-lg border border-edge object-cover sm:h-14 sm:w-14"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Author pubkey={submission.pubkey} size={22} />
              <ResultsScore score={score} />
            </div>
            <EntryDateLink submission={submission} compact />
          </li>
        );
      })}
    </ol>
  );
}
