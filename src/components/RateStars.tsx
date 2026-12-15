import { useState } from "react";

import { useContest } from "../app/hooks";
import { publishRating } from "../nostr/publish";
import type { Submission } from "../core/entries";
import { StarsInput } from "./Stars";

/** A judge's star input for one entry, handling signing and publishing */
export function RateStars({
  submission,
  myRating,
  size = 30,
}: {
  submission: Submission;
  myRating: number | undefined;
  size?: number;
}) {
  const { contest, phase } = useContest();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function rate(stars: number) {
    setPending(true);
    setError(null);
    try {
      await publishRating(submission, stars, contest);
    } catch (error) {
      setError(String(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <StarsInput value={myRating ?? 0} onRate={rate} disabled={pending || phase === "final"} size={size} />
      {error && <p role="alert" className="label mt-2 text-red normal-case">{error}</p>}
    </div>
  );
}
