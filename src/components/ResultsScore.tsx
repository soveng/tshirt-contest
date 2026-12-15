import { useContest } from "../app/hooks";
import type { SubmissionScore } from "../core/ratings";
import { StarsDisplay } from "./Stars";

export function ResultsScore({
  score,
  starSize = 16,
}: {
  score: SubmissionScore;
  starSize?: number;
}) {
  const { contest } = useContest();
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <StarsDisplay value={score.average} size={starSize} />
      <span className="font-mono text-xs text-muted">
        {score.average.toFixed(1)} · {score.count}/{contest.judges.length} judges
      </span>
    </div>
  );
}
