/** Who counts as an entrant: the hashtag or a mention of the official account, or both. */
export type EntryRule = "hashtag-or-mention" | "hashtag-and-mention";

export type Phase = "open" | "judging" | "final";

/** One contest. Times are unix seconds and both bounds are inclusive. Ids are hex. */
export interface Contest {
  id: string;
  edition: string;
  name: string;
  briefUrl: string;
  announcementId: string;
  opensAt: number;
  closesAt: number;
  hashtag: string;
  entryRule: EntryRule;
  judges: string[];
  ratingNamespace: string;
  include: string[];
  exclude: string[];
  excludeAuthors: string[];
  resultsPublished: boolean;
}
