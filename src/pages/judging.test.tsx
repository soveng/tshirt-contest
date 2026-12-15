// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { finalizeEvent, generateSecretKey } from "nostr-tools";
import { beforeEach, expect, test, vi } from "vitest";
import { Header } from "../components/Header";
import { RateStars } from "../components/RateStars";
import { sec08 } from "../contests/sec-08";
import { sec09 } from "../contests/sec-09";
import type { Phase } from "../contests/types";
import { toSubmission } from "../core/entries";
import { JudgesPage } from "./JudgesPage";
import { ResultsPage } from "./ResultsPage";
import { GalleryPage } from "./GalleryPage";

const state = { contest: sec09, phase: "open" as Phase, loadState: "ready", media: {}, deletions: [] };
const submission = toSubmission(finalizeEvent({ kind: 1, created_at: 1, tags: [], content: "https://example.com/design.jpg" }, generateSecretKey()), false);
let submissions = [submission, { ...submission, id: "f".repeat(64) }];
const leaderboard = [{ submission, score: { average: 4.5, count: 1, byJudge: {} }, rank: 1 }];

vi.mock("../app/hooks", () => ({
  useContest: () => state,
  useLeaderboard: () => leaderboard,
  useSubmissions: () => submissions,
  useActiveAccount: () => undefined,
  useIsJudge: () => false,
  useScores: () => new Map(),
  useProfile: () => undefined,
}));
vi.mock("../nostr/client", () => ({ loginWithExtension: vi.fn(), logout: vi.fn() }));
vi.mock("../nostr/publish", () => ({ publishRating: vi.fn() }));

beforeEach(() => {
  state.contest = sec09;
  state.phase = "open";
  submissions = [submission, { ...submission, id: "f".repeat(64) }];
});

test("unpublished results never render the available leaderboard", () => {
  const html = renderToStaticMarkup(<ResultsPage />);
  expect(html).toContain("Results are announced after judging closes.");
  expect(html).not.toContain("4.50");
  expect(html).not.toContain(submission.images[0]);
});

test("published results render the archived leaderboard", () => {
  state.contest = sec08;
  state.phase = "final";
  const html = renderToStaticMarkup(<ResultsPage />);
  expect(html).toContain("4.50");
  expect(html).toContain(submission.images[0]);
});

test.each(["open", "final"] as const)("rating controls reflect the %s contest phase", (phase) => {
  state.phase = phase;
  const html = renderToStaticMarkup(<RateStars submission={submission} myRating={4} />);
  const buttons = html.match(/<button[^>]*>/g)!;
  expect(buttons).toHaveLength(5);
  expect(buttons.every((button) => button.includes(' disabled=""'))).toBe(phase === "final");
});

test("header reports the total entry count", () => {
  const html = renderToStaticMarkup(<MemoryRouter><Header /></MemoryRouter>);
  expect(html).toContain('aria-label="Gallery, 2 entries"');
});

test("final judging page explains that public ratings are read-only", () => {
  state.contest = sec08;
  state.phase = "final";
  const html = renderToStaticMarkup(<JudgesPage />);
  expect(html).toContain("Ratings are public, signed Nostr events.");
  expect(html).toContain("read-only");
});

test("each live arrival appends without moving any visible shuffled card", async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const container = document.createElement("div");
  const root = createRoot(container);
  const render = () => root.render(<MemoryRouter><GalleryPage /></MemoryRouter>);
  const links = () => [...container.querySelectorAll('figcaption a[href*="nevent"]')].map((a) => a.getAttribute("href"));
  try {
    await act(render);
    const random = [...container.querySelectorAll("button")].find((b) => b.textContent === "Random")!;
    await act(() => random.click());
    let previous = links();
    expect(previous).toHaveLength(2);
    for (const id of ["d", "e"]) {
      submissions = [{ ...submission, id: id.repeat(64) }, ...submissions];
      await act(render);
      const current = links();
      expect(current).toHaveLength(previous.length + 1);
      expect(current.slice(0, previous.length)).toEqual(previous);
      previous = current;
    }
  } finally {
    await act(() => root.unmount());
  }
});
