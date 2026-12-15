import type { NostrEvent } from "nostr-tools";
import { describe, expect, test } from "vitest";

import { nextUntil } from "./archive";

const event = (id: string, created_at: number) => ({ id, created_at }) as NostrEvent;

describe("nextUntil", () => {
  test("pages back from the oldest event of a page with something new", () => {
    expect(nextUntil([event("a", 30), event("b", 10)], new Set(["a"]))).toBe(10);
  });

  test("stops when a page brings nothing new for the filter", () => {
    expect(nextUntil([event("a", 30)], new Set(["a"]))).toBeUndefined();
    expect(nextUntil([], new Set())).toBeUndefined();
  });
});
