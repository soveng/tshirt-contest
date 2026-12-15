import { verifyEvent, type Filter, type NostrEvent } from "nostr-tools";

import { OFFICIAL_PUBKEY } from "../contests/shared";
import type { Contest } from "../contests/types";
import { cleanContent, extractImages, hasVideo } from "./media";

export interface Submission {
  id: string;
  pubkey: string;
  createdAt: number;
  content: string;
  images: string[];
  /** True when the author published a kind 5 for it. The entry stays in the record. */
  deleted: boolean;
  event: NostrEvent;
}

/** A t tag with the hashtag in any case, or the hashtag in the content. */
function hasHashtag(event: NostrEvent, tag: string): boolean {
  const lower = tag.toLowerCase();
  if (event.tags.some((t) => t[0] === "t" && t[1]?.toLowerCase() === lower)) return true;
  return new RegExp(`#${tag}\\b`, "i").test(event.content);
}

/** Replies inherit the parent's p tags, so a reply to the official account also matches. */
function mentionsOfficial(event: NostrEvent): boolean {
  return event.tags.some((t) => t[0] === "p" && t[1] === OFFICIAL_PUBKEY);
}

function passesRule(event: NostrEvent, c: Contest): boolean {
  const tagged = hasHashtag(event, c.hashtag);
  const mentioned = mentionsOfficial(event);
  return c.entryRule === "hashtag-and-mention" ? tagged && mentioned : tagged || mentioned;
}

function isEligible(event: NostrEvent, c: Contest): boolean {
  const inWindow = event.created_at >= c.opensAt && event.created_at <= c.closesAt;
  // The official account runs every contest, so it never enters one.
  const author = event.pubkey !== OFFICIAL_PUBKEY && !c.excludeAuthors.includes(event.pubkey);
  return inWindow && author && !c.exclude.includes(event.id);
}

/** A kind 1 note in the window, off the exclude lists, with an image and no video, that passes the rule or is on the include list. */
export function isEntry(event: NostrEvent, c: Contest): boolean {
  const ruled = c.include.includes(event.id) || passesRule(event, c);
  return event.kind === 1 && isEligible(event, c) && ruled && extractImages(event).length > 0 && !hasVideo(event);
}

export function toSubmission(event: NostrEvent, deleted: boolean): Submission {
  const images = extractImages(event);
  return {
    id: event.id,
    pubkey: event.pubkey,
    createdAt: event.created_at,
    content: cleanContent(event.content, images),
    images,
    deleted,
    event,
  };
}

/** Relay filters for candidate entries. Relays match #t case-sensitively, so three cases are asked for. */
export function entryFilters(c: Contest): Filter[] {
  const window = { kinds: [1], since: c.opensAt, until: c.closesAt };
  const filters: Filter[] = [{ ...window, "#p": [OFFICIAL_PUBKEY] }];
  if (c.entryRule === "hashtag-or-mention") {
    filters.push({ ...window, "#t": [c.hashtag.toLowerCase(), c.hashtag, c.hashtag.toUpperCase()] });
  }
  if (c.include.length > 0) filters.push({ ids: c.include });
  return filters;
}

/** Ids of entries that a kind 5 signed by their own author points at. Live deletions arrive unverified. */
function deletedIds(deletions: NostrEvent[], entries: NostrEvent[]): Set<string> {
  const authors = new Map(entries.map((e) => [e.id, e.pubkey]));
  const deleted = deletions
    .filter((d) => d.kind === 5 && verifyEvent(d))
    .flatMap((d) => d.tags.filter((t) => t[0] === "e" && authors.get(t[1]) === d.pubkey).map((t) => t[1]));
  return new Set(deleted);
}

/** The notes that are entries, newest first, with author deletions marked. */
export function listSubmissions(notes: NostrEvent[], deletions: NostrEvent[], c: Contest): Submission[] {
  const entries = notes.filter((e) => isEntry(e, c));
  const deleted = deletedIds(deletions, entries);
  return entries.map((e) => toSubmission(e, deleted.has(e.id))).sort((a, b) => b.createdAt - a.createdAt);
}
