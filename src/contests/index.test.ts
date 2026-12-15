import { describe, expect, test } from "vitest";

import { CONTESTS, currentContest, getContest, hashtagSearchUrl, phase } from "./index";
import { eventId, npub, unix } from "./shared";

const sec08 = getContest("sec-08")!;
const sec09 = getContest("sec-09")!;
const HEX_ID = /^[0-9a-f]{64}$/;

describe("phase", () => {
  test("is open through closesAt and judging after", () => {
    expect(phase(sec09, sec09.closesAt)).toBe("open");
    expect(phase(sec09, sec09.closesAt + 1)).toBe("judging");
  });

  test("is final once closed with results published", () => {
    expect(phase(sec08, sec08.closesAt + 1)).toBe("final");
  });
});

describe("lookup", () => {
  test("currentContest is the newest", () => {
    expect(currentContest().id).toBe("sec-09");
  });

  test("getContest returns undefined for unknown ids", () => {
    expect(getContest("nope")).toBeUndefined();
  });
});

describe("config", () => {
  test("announcement ids are 64 hex chars", () => {
    for (const c of CONTESTS) expect(c.announcementId).toMatch(HEX_ID);
  });

  test("contest ids and rating namespaces are unique", () => {
    expect(new Set(CONTESTS.map((c) => c.id)).size).toBe(CONTESTS.length);
    expect(new Set(CONTESTS.map((c) => c.ratingNamespace)).size).toBe(CONTESTS.length);
  });

  test("unix rejects a malformed time", () => {
    expect(() => unix("2026-13-40")).toThrow(/ISO 8601/);
  });

  test("npub and eventId reject the wrong kind of reference", () => {
    const note = "note1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqsxthhhz";
    expect(() => npub(note)).toThrow(/npub/);
    expect(() => eventId("npub1s0veng2gvfwr62acrxhnqexq76sj6ldg3a5t935jy8e6w3shr5vsnwrmq5")).toThrow(/event/);
  });
});

describe("hashtagSearchUrl", () => {
  test("searches the hashtag over the days the contest was open", () => {
    expect(hashtagSearchUrl(sec08)).toBe("https://ants.sh/?q=%23SovEng+since%3A2026-05-26+until%3A2026-06-16");
  });
});
