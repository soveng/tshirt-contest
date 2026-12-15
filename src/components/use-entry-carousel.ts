import { useCallback, useEffect, useRef, useState } from "react";

import { useContest } from "../app/hooks";
import type { Submission } from "../core/entries";
import { imageSources } from "../core/media";

export function useEntryCarousel(submission: Submission) {
  const { media } = useContest();
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  // isEntry requires an image, so every submission has at least one.
  const image = submission.images[active];
  const hasCarousel = submission.images.length > 1;

  const preloadCarousel = useCallback(() => {
    for (const url of submission.images) {
      const img = new Image();
      img.src = imageSources(url, media, "full")[0];
    }
  }, [submission.images, media]);

  useEffect(() => {
    if (!hasCarousel) return;
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          preloadCarousel();
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasCarousel, submission.id, preloadCarousel]);

  function showSlide(next: number) {
    preloadCarousel();
    setActive(next);
  }

  return { rootRef, active, image, hasCarousel, showSlide };
}
