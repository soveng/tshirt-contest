import { PrivateKeyAccount } from "applesauce-accounts/accounts";
import { finalizeEvent, generateSecretKey, verifyEvent } from "nostr-tools";
import { beforeEach, expect, test, vi } from "vitest";
import { sec08 } from "../contests/sec-08";
import { sec09 } from "../contests/sec-09";
import { toSubmission } from "../core/entries";
import { accounts, eventStore, pool } from "./client";
import { publishRating } from "./publish";

vi.mock("./client", async () => {
  const { AccountManager } = await import("applesauce-accounts");
  const { EventStore } = await import("applesauce-core");
  return { accounts: new AccountManager(), eventStore: new EventStore(), pool: { publish: vi.fn() } };
});

const submission = toSubmission(finalizeEvent({ kind: 1, created_at: 1, tags: [], content: "An entry" }, generateSecretKey()), false);

beforeEach(() => {
  vi.restoreAllMocks();
  vi.mocked(pool.publish).mockReset().mockResolvedValue([{ from: "wss://one", ok: true }]);
  const account = PrivateKeyAccount.generateNew();
  accounts.addAccount(account);
  accounts.setActive(account);
  vi.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 11, 15));
});

test("publishRating throws when every relay rejects and preserves rejection reasons", async () => {
  vi.mocked(pool.publish).mockResolvedValue([{ from: "wss://one", ok: false, message: "blocked" }]);
  await expect(publishRating(submission, 4, sec09)).rejects.toThrow("wss://one: blocked");
  const signed = vi.mocked(pool.publish).mock.calls[0][1];
  expect(eventStore.hasEvent(signed.id)).toBe(false);
});

test("publishRating resolves when one relay accepts and stores the signed rating", async () => {
  vi.mocked(pool.publish).mockResolvedValue([{ from: "wss://one", ok: false, message: "blocked" }, { from: "wss://two", ok: true }]);
  await expect(publishRating(submission, 4, sec09)).resolves.toBeUndefined();
  const signed = vi.mocked(pool.publish).mock.calls[0][1];
  expect(verifyEvent(signed)).toBe(true);
  expect(eventStore.getEvent(signed.id)).toEqual(signed);
});

test("publishRating throws without a signer", async () => {
  accounts.clearActive();
  await expect(publishRating(submission, 4, sec09)).rejects.toThrow(/account|signer/i);
  expect(pool.publish).not.toHaveBeenCalled();
});

test("publishRating rejects a final contest before signing or publishing", async () => {
  const sign = vi.spyOn(accounts.signer, "signEvent");
  await expect(publishRating(submission, 4, sec08)).rejects.toThrow(/final|read-only/i);
  expect(sign).not.toHaveBeenCalled();
  expect(pool.publish).not.toHaveBeenCalled();
});
