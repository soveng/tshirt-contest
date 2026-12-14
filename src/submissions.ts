import type { NostrEvent } from "nostr-tools";

import { cleanContent, extractImages } from "./core/media";
import type { Submission } from "./types";

/** Turn a confirmed entry note into a Submission */
export function toSubmission(event: NostrEvent): Submission {
  const images = extractImages(event);
  return {
    id: event.id,
    pubkey: event.pubkey,
    createdAt: event.created_at,
    content: cleanContent(event.content, images),
    images,
    event,
  };
}
