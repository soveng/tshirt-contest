import { nip19 } from "nostr-tools";

import type { Submission } from "../core/entries";
import { postedDay } from "./format";
import { ExternalLink } from "./ui";

/** The posting day, linked to the note on njump, with a mark when the author deleted it. */
export function EntryDateLink({ submission }: { submission: Submission }) {
  const nevent = nip19.neventEncode({ id: submission.id, author: submission.pubkey });
  return (
    <span className="label flex shrink-0 flex-wrap justify-end gap-x-3 text-dim">
      <ExternalLink href={`https://njump.to/${nevent}`} className="hover:text-bone">
        {postedDay(submission.createdAt)}
      </ExternalLink>
      {submission.deleted && (
        <span className="text-red" title="The author deleted this note on Nostr. The archive keeps it.">
          Deleted by author
        </span>
      )}
    </span>
  );
}
