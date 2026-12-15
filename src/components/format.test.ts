import { describe, expect, test } from "vitest";

import { getContest } from "../contests";
import { deadlineDay, entryCount, postedDay } from "./format";

test.each([[0, "0 entries"], [1, "1 entry"], [2, "2 entries"]] as const)("entry count %i reads %s", (count, expected) => {
  expect(entryCount(count)).toBe(expected);
});

describe("deadlineDay", () => {
  test("names the day each contest announced as its deadline", () => {
    expect(deadlineDay(getContest("sec-08")!.closesAt)).toBe("Jun 15, 2026");
    expect(deadlineDay(getContest("sec-09")!.closesAt)).toBe("Jan 7, 2027");
  });
});

describe("postedDay", () => {
  test("uses the UTC day", () => {
    expect(postedDay(Date.UTC(2027, 0, 7, 23, 30) / 1000)).toBe("Jan 7, 2027");
  });
});
