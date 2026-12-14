import { JUDGES, ORGANIZER_PUBKEY, unix } from "./shared";
import type { Contest } from "./types";

export const sec09: Contest = {
  id: "sec-09",
  edition: "SEC-09",
  name: "Dress the Mesh",
  briefUrl: "https://soveng.com/sec-09-contest",
  announcementId: "64bf4c53804e978f4240729c0c10f470af228777b37c4be93cb2879cce53dbd7",
  opensAt: unix("2026-12-11T19:33:22Z"),
  // End of January 7 in UTC-12, the last time zone to reach the deadline.
  closesAt: unix("2027-01-08T11:59:59Z"),
  hashtag: "SovEng",
  entryRule: "hashtag-and-mention",
  judges: JUDGES,
  ratingNamespace: "com.soveng.tshirt.sec-09",
  include: [],
  exclude: [],
  excludeAuthors: [ORGANIZER_PUBKEY],
  resultsPublished: false,
};
