import { nip19 } from "nostr-tools";

import type { Submission } from "../core/entries";

function formatSubmissionDate(unixSeconds: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(unixSeconds * 1000));
}

export function EntryDateLink({
  submission,
  compact = false,
}: {
  submission: Submission;
  compact?: boolean;
}) {
  const nevent = nip19.neventEncode({ id: submission.id, author: submission.pubkey });

  const link = (
    <a
      href={`https://njump.to/${nevent}`}
      target="_blank"
      rel="noreferrer"
      className={
        compact
          ? "inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-muted transition-colors hover:text-flame"
          : "inline-flex items-baseline gap-1 font-mono text-xs leading-none text-flame/50 transition-colors hover:text-flame sm:text-sm"
      }
    >
      {formatSubmissionDate(submission.createdAt)}
      <span aria-hidden>↗</span>
    </a>
  );
  if (!submission.deleted) return link;
  return (
    <span className="inline-flex items-baseline gap-2">
      {link}
      <span className="font-mono text-[10px] tracking-wide text-flame-soft uppercase" title="The author deleted this note on Nostr. The archive keeps it.">
        Deleted by author
      </span>
    </span>
  );
}
