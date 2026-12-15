import type { Submission } from "../core/entries";
import { Author } from "./Author";
import { EntryCarousel } from "./EntryCarousel";
import { EntryDateLink } from "./EntryDateLink";

/** An entry's images with its author and posting day underneath. */
export function GalleryCard({ submission }: { submission: Submission }) {
  return (
    <figure className="break-inside-avoid">
      <EntryCarousel submission={submission} className="border border-line" />
      <figcaption className="mt-3 flex items-start justify-between gap-4 text-[18px]">
        <Author pubkey={submission.pubkey} />
        <EntryDateLink submission={submission} />
      </figcaption>
    </figure>
  );
}
