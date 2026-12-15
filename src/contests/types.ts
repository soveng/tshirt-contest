/** Who counts as an entrant: the hashtag or a mention of the official account, or both. */
type EntryRule = "hashtag-or-mention" | "hashtag-and-mention";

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
  /** Repository path to this contest's social preview artwork. */
  previewArtwork: string;
  /** Entry image URLs chosen for social preview tiles; other entries use their first image. */
  previewImages?: Record<string, string>;
}
