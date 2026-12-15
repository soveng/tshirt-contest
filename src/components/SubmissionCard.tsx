import type { Submission } from "../core/entries";
import { Author } from "./Author";
import { EntryCarousel } from "./EntryCarousel";
import { EntryDateLink } from "./EntryDateLink";
import { NoteContent } from "./NoteContent";
import { RateStars } from "./RateStars";

/** One entry on the judging page: images on the left, note and stars on the right. */
export function SubmissionCard({ submission, isJudge, myRating }: {
  submission: Submission;
  isJudge: boolean;
  myRating: number | undefined;
}) {
  return (
    <article className="grid gap-6 border-t border-line-strong pt-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
      <EntryCarousel submission={submission} className="border border-line" />
      <div className="flex min-w-0 flex-col items-start gap-5 lg:sticky lg:top-28 lg:self-start">
        <EntryDateLink submission={submission} />
        <Author pubkey={submission.pubkey} size={32} />
        <NoteContent content={submission.content} maxLength={400} />
        {isJudge && <RateStars submission={submission} myRating={myRating} size={28} />}
      </div>
    </article>
  );
}
