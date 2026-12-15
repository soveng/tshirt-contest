import type { Submission } from "../core/entries";
import { Author } from "./Author";
import { EntryCarousel } from "./EntryCarousel";
import { useEntryCarousel } from "./use-entry-carousel";
import { EntryDateLink } from "./EntryDateLink";

export function GalleryCard({ submission }: { submission: Submission }) {
  const { rootRef, active, image, hasCarousel, showSlide } = useEntryCarousel(submission);

  return (
    <article
      ref={rootRef}
      className="mb-5 break-inside-avoid overflow-hidden rounded-xl border border-edge bg-panel-2"
    >
      <div className="relative bg-ink">
        <EntryCarousel
          submission={submission}
          active={active}
          image={image}
          hasCarousel={hasCarousel}
          showSlide={showSlide}
          imageClassName="block w-full"
          tapToNavigate
        />
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-edge/70 px-2.5 py-2">
        <Author pubkey={submission.pubkey} size={20} />
        <EntryDateLink submission={submission} compact />
      </div>
    </article>
  );
}
