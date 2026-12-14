import { useCallback, useEffect, useRef, useState } from "react";

import type { Submission } from "../types";

export function useEntryCarousel(submission: Submission) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const hasImages = submission.images.length > 0;
  const image = hasImages ? submission.images[active] : null;
  const hasCarousel = submission.images.length > 1;

  const preloadCarousel = useCallback(() => {
    for (const url of submission.images) {
      const img = new Image();
      img.src = url;
    }
  }, [submission.images]);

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
