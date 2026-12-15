import { RELAYS } from "../contests/shared";
import { phase } from "../contests";
import type { Contest } from "../contests/types";
import type { Submission } from "../core/entries";
import { ratingTemplate } from "../core/ratings";
import { accounts, eventStore, pool } from "./client";

/** Signs a star rating as a NIP-32 label. Throws unless a relay accepted it. */
export async function publishRating(submission: Submission, stars: number, c: Contest): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  if (phase(c, now) === "final") throw new Error("This contest is final. Ratings are read-only.");
  const template = ratingTemplate(submission, stars, c, now);
  const signed = await accounts.signer.signEvent(template);
  const responses = await pool.publish(RELAYS, signed);
  if (!responses.some((r) => r.ok)) {
    const reasons = responses.map((r) => `${r.from}: ${r.message ?? "rejected"}`).join("; ");
    throw new Error(`No relay accepted the rating. ${reasons}`);
  }
  eventStore.add(signed);
}
