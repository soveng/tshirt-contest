import { useContest } from "../app/hooks";
import type { SubmissionScore } from "../core/ratings";
import { StarsDisplay } from "./Stars";
import { Meta } from "./ui";

/** Stars for the average, then the number and how many judges rated. */
export function ResultsScore({ score }: { score: SubmissionScore }) {
  const { contest } = useContest();
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <StarsDisplay value={score.average} size={16} />
      <Meta>
        {score.average.toFixed(2)} from {score.count} of {contest.judges.length} judges
      </Meta>
    </span>
  );
}
