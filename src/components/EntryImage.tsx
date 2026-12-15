import { useState } from "react";

import { useContest } from "../app/hooks";
import { imageSources } from "../core/media";

/**
 * An entry image from its stored copy, then the original URL, then a placeholder.
 * Give it key={url} so a new image starts again from the stored copy.
 */
export function EntryImage({ url, size, className, eager = false }: {
  url: string;
  size: "full" | "thumb";
  className: string;
  eager?: boolean;
}) {
  const { media } = useContest();
  const sources = imageSources(url, media, size);
  const [failures, setFailures] = useState(0);
  const stored = media[url];

  if (failures >= sources.length) {
    return (
      <div className={`${className} flex aspect-square items-center justify-center bg-panel-2 font-mono text-xs text-muted`}>
        Image unavailable
      </div>
    );
  }
  return (
    <img
      src={sources[failures]}
      onError={() => setFailures((n) => n + 1)}
      alt=""
      width={stored?.width}
      height={stored?.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
