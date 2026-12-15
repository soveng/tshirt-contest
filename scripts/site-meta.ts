import { deadlineDay } from "../src/components/format";
import { SERIES_NAME } from "../src/contests/shared";
import type { Contest } from "../src/contests/types";

export const DEFAULT_SITE_URL = "https://tshirt.soveng.com";

export function escapeMarkup(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** Static tags let link-preview crawlers read each contest without running JavaScript. */
export function renderPageMeta(html: string, contest: Contest, siteUrl: string): string {
  const title = escapeMarkup(`${contest.edition} · ${contest.name}`);
  const description = escapeMarkup(contest.resultsPublished
    ? `Browse ${contest.edition} #${contest.hashtag} t-shirt designs, final judge ratings and results from Sovereign Engineering.`
    : `${contest.name}. Browse ${contest.edition} #${contest.hashtag} t-shirt designs from Sovereign Engineering. Entry deadline: ${deadlineDay(contest.closesAt)}.`);
  const url = escapeMarkup(`${siteUrl}/${contest.id}`);
  const image = escapeMarkup(`${siteUrl}/og/${contest.id}.png`);
  const alt = escapeMarkup(`${contest.edition}: ${contest.name}. ${SERIES_NAME}, Sovereign Engineering.`);
  const tags = `<!-- contest-meta -->
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="Sovereign Engineering" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:secure_url" content="${image}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${alt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${alt}" />
    <!-- /contest-meta -->`;
  return html.replace(/<!-- contest-meta -->[\s\S]*?<!-- \/contest-meta -->/, () => tags);
}
