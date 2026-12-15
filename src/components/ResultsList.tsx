import type { Ranked } from "../core/ratings";
import { Author } from "./Author";
import { EntryDateLink } from "./EntryDateLink";
import { EntryImage } from "./EntryImage";
import { ResultsScore } from "./ResultsScore";

/** Every rated entry below the podium, one ruled row each. */
export function ResultsList({ items }: { items: Ranked[] }) {
  return (
    <ol>
      {items.map(({ submission, score, rank }) => (
        <li key={submission.id} className="flex items-center gap-4 border-b border-line py-4 sm:gap-6">
          <span className="w-10 shrink-0 text-[32px] leading-none text-dim">{rank}</span>
          <EntryImage url={submission.images[0]} size="thumb" className="h-16 w-16 shrink-0 object-cover" />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-[18px]">
            <Author pubkey={submission.pubkey} />
            <ResultsScore score={score} />
            <EntryDateLink submission={submission} />
          </div>
        </li>
      ))}
    </ol>
  );
}
