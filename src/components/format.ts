import { DEADLINE_TIME_ZONE } from "../contests/shared";

export function entryCount(count: number): string {
  return `${count} ${count === 1 ? "entry" : "entries"}`;
}

/** A unix time as a calendar day, such as "Jan 7, 2027". */
function formatDay(unixSeconds: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone }).format(
    new Date(unixSeconds * 1000),
  );
}

/** The UTC day a note was posted. */
export function postedDay(unixSeconds: number): string {
  return formatDay(unixSeconds, "UTC");
}

/** The deadline day, which ends at closesAt. */
export function deadlineDay(closesAt: number): string {
  return formatDay(closesAt, DEADLINE_TIME_ZONE);
}
