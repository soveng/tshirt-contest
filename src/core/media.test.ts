import type { NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { cleanContent, extractImages, hasVideo, imageSources, type MediaMap } from "./media";

function note(content: string, tags: string[][] = []): NostrEvent {
  return { id: "a".repeat(64), pubkey: "b".repeat(64), created_at: 1, kind: 1, tags, content, sig: "" };
}

describe("extractImages", () => {
  const event = note("look https://c.example/3.jpg and https://c.example/anim.gif https://a.example/1.png", [
    ["imeta", "url https://a.example/1.png", "m image/png"],
    ["imeta", "url https://a.example/clip.mov"],
    ["r", "https://b.example/2.webp"],
  ]);

  test("returns imeta, r-tag and content URLs, deduplicated, without gif or video", () => {
    expect(extractImages(event)).toEqual([
      "https://a.example/1.png",
      "https://b.example/2.webp",
      "https://c.example/3.jpg",
    ]);
  });

  test("gives the same result when called twice", () => {
    expect(extractImages(event)).toEqual(extractImages(event));
  });
});

describe("hasVideo", () => {
  test("is true for a .mov in imeta", () => {
    expect(hasVideo(note("", [["imeta", "url https://a.example/clip.mov"]]))).toBe(true);
  });

  test("is true for a video URL in the middle of the content", () => {
    expect(hasVideo(note("https://a.example/clip.mp4 and https://a.example/1.png"))).toBe(true);
  });

  test("is false for images only", () => {
    expect(hasVideo(note("https://a.example/1.png"))).toBe(false);
  });
});

describe("cleanContent", () => {
  test("removes image URLs and markdown images and collapses blank lines", () => {
    const content = "My entry\n\nhttps://a.example/1.png\n\n\n![mock](https://a.example/2.jpg)\n\nThanks  ";
    expect(cleanContent(content, ["https://a.example/1.png", "https://a.example/2.jpg"])).toBe("My entry\n\nThanks");
  });
});

describe("imageSources", () => {
  const url = "https://a.example/1.png";
  const map: MediaMap = {
    [url]: { sha256: "f".repeat(64), full: "/media/f.webp", thumb: "/media/f-thumb.webp", width: 10, height: 10 },
  };

  test("tries the stored copy, then the original", () => {
    expect(imageSources(url, map, "thumb")).toEqual(["/media/f-thumb.webp", url]);
    expect(imageSources(url, map, "full")).toEqual(["/media/f.webp", url]);
  });

  test("returns only the original when no copy is stored", () => {
    expect(imageSources("https://x.example/2.png", map, "thumb")).toEqual(["https://x.example/2.png"]);
  });
});
