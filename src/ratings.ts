import { accounts, eventStore, pool } from "./nostr";
import { LEGACY_CONTEST, RELAYS } from "./config";
import { ratingTemplate } from "./core/ratings";
import type { Submission } from "./types";

/** Publish a star rating for a submission as a signed NIP-32 label event */
export async function publishRating(submission: Submission, stars: number): Promise<void> {
  const template = ratingTemplate(submission, stars, LEGACY_CONTEST, Math.floor(Date.now() / 1000));
  const signed = await accounts.signer.signEvent(template);
  eventStore.add(signed);
  await pool.publish(RELAYS, signed);
}
