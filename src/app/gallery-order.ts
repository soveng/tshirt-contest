import type { Submission } from "../core/entries";

/** Preserve the last clicked shuffle, with new live entries after those cards. */
export function randomGalleryOrder(submissions: Submission[], ids: string[]): Submission[] {
  const positions = new Map(ids.map((id, index) => [id, index]));
  return [...submissions].sort((a, b) => (positions.get(a.id) ?? ids.length) - (positions.get(b.id) ?? ids.length));
}
