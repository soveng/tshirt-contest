import type { NostrEvent } from "nostr-tools";

/** A web-sized copy of an entry image, stored under public/media/. */
export interface MediaEntry {
  sha256: string;
  full: string;
  thumb: string;
  width: number;
  height: number;
}

/** Stored copies keyed by the original image URL. */
export type MediaMap = Record<string, MediaEntry>;

// Still images only. Gifs are left out on purpose.
const IMAGE_URL = /https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|webp|avif)(?:\?[^\s"'<>]*)?/gi;
const IS_IMAGE_URL = new RegExp(IMAGE_URL.source, "i");
// Any linked media. Used only to scrub URLs from the note text.
const MEDIA_URL = /https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|gif|webp|avif|mp4|mov|webm|m4v)(?:\?[^\s"'<>]*)?/gi;
const MARKDOWN_IMAGE = /!\[[^\]]*\]\(\s*https?:\/\/[^\s"'<>)]+\.(?:png|jpe?g|gif|webp|avif)(?:\?[^\s"'<>)]*)?\s*\)/gi;
const GIF_URL = /\.gif(?:[?#]|$)/i;
const VIDEO_URL = /\.(?:mp4|mov|webm|m4v)(?:[?#]|$)/i;

function isStill(url: string): boolean {
  return !GIF_URL.test(url) && !VIDEO_URL.test(url);
}

function tagImages(tag: string[]): string[] {
  if (tag[0] === "imeta") {
    return tag
      .slice(1)
      .filter((part) => part.startsWith("url "))
      .map((part) => part.slice(4).trim())
      .filter(isStill);
  }
  if (tag[0] === "r" && tag[1] && IS_IMAGE_URL.test(tag[1])) return [tag[1]];
  return [];
}

/** Still image URLs from imeta and r tags, then from the content, without repeats. */
export function extractImages(event: NostrEvent): string[] {
  const fromTags = event.tags.flatMap(tagImages);
  const fromContent = event.content.match(IMAGE_URL) ?? [];
  return [...new Set([...fromTags, ...fromContent])];
}

/** True when the content, an imeta tag or an r tag links a video. */
export function hasVideo(event: NostrEvent): boolean {
  const mediaTags = event.tags.filter((tag) => tag[0] === "imeta" || tag[0] === "r");
  const words = event.content.split(/\s+/);
  return [...words, ...mediaTags.flatMap((tag) => tag.slice(1))].some((value) => VIDEO_URL.test(value));
}

/** The note text without image URLs, markdown images or runs of blank lines. */
export function cleanContent(content: string, images: readonly string[]): string {
  const text = content.replace(MARKDOWN_IMAGE, "");
  return images
    .reduce((rest, url) => rest.replaceAll(url, ""), text)
    .replace(MEDIA_URL, "")
    .replace(/^\s+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
}

/** URLs to try in order: the stored copy if there is one, then the original. */
export function imageSources(url: string, map: MediaMap, size: "full" | "thumb"): string[] {
  const stored = map[url];
  return stored ? [stored[size], url] : [url];
}
