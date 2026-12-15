import type { Submission } from "../core/entries";
import { EntryImage } from "./EntryImage";
import { useEntryCarousel } from "./use-entry-carousel";

const SIDE = "group absolute inset-y-0 flex w-1/2 cursor-pointer items-center px-3 text-2xl text-bone";
const ARROW = "flex h-10 w-10 items-center justify-center bg-ink/70 opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:opacity-0";

/** An entry's images. Each half of the image steps to the previous or next one. */
export function EntryCarousel({ submission, className = "" }: { submission: Submission; className?: string }) {
  const { rootRef, active, image, hasCarousel, showSlide } = useEntryCarousel(submission);
  const count = submission.images.length;

  return (
    <div ref={rootRef} className={`relative bg-panel ${className}`}>
      <EntryImage key={image} url={image} size="full" className="block w-full" eager={hasCarousel} />
      {hasCarousel && (
        <>
          <button type="button" onClick={() => showSlide((active - 1 + count) % count)} aria-label="Previous image" className={`${SIDE} left-0 justify-start`}>
            <span className={ARROW}>‹</span>
          </button>
          <button type="button" onClick={() => showSlide((active + 1) % count)} aria-label="Next image" className={`${SIDE} right-0 justify-end`}>
            <span className={ARROW}>›</span>
          </button>
          <span className="label pointer-events-none absolute right-3 bottom-3 bg-ink/70 px-2 py-1">
            {active + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
}
