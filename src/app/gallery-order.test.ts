import { expect, test } from "vitest";
import { randomGalleryOrder } from "./gallery-order";
import type { Submission } from "../core/entries";

const entries = [{ id: "c" }, { id: "b" }, { id: "a" }] as Submission[];

test("random order keeps existing cards stable when live entries arrive", () => {
  const order = ["b", "a", "c"];
  const live = [{ id: "d" } as Submission, ...entries];
  expect(randomGalleryOrder(live, order).map((s) => s.id)).toEqual(["b", "a", "c", "d"]);
  expect(live.map((s) => s.id)).toEqual(["d", "c", "b", "a"]);
});

test("random order uses updated entry data without changing its position", () => {
  const updated = { id: "b", deleted: true } as Submission;
  const ordered = randomGalleryOrder([entries[0], updated, entries[2]], ["b", "a", "c"]);
  expect(ordered.map((s) => s.id)).toEqual(["b", "a", "c"]);
  expect(ordered[0]).toBe(updated);
});
