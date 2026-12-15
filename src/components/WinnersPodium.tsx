import { useContest } from "../app/hooks";
import type { Ranked } from "../core/ratings";
import { GalleryCard } from "./GalleryCard";
import { Meta } from "./ui";

const PLACES = ["1st place", "2nd place", "3rd place"];

/** The top three, laid out like the prize row on the soveng.com contest page. */
export function WinnersPodium({ items }: { items: Ranked[] }) {
  const { contest } = useContest();
  return (
    <ol className="grid gap-12 border-y border-line py-10 md:grid-cols-[1.3fr_1fr_1fr] md:gap-6">
      {items.map(({ submission, score, rank }) => (
        <li key={submission.id} className="min-w-0">
          <Meta>{PLACES[rank - 1]}</Meta>
          <p className={`mt-4 mb-3 text-[clamp(32px,4.2vw,64px)] leading-none tracking-[-0.04em] ${rank === 1 ? "text-red" : ""}`}>
            {score.average.toFixed(2)}
          </p>
          <Meta className="mb-6">
            {score.count} of {contest.judges.length} judges
          </Meta>
          <GalleryCard submission={submission} />
        </li>
      ))}
    </ol>
  );
}
