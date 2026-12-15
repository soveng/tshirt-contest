import { eventId, JUDGES, ORGANIZER_PUBKEY, unix } from "./shared";
import type { Contest } from "./types";

export const sec08: Contest = {
  id: "sec-08",
  edition: "SEC-08",
  name: "T-shirt design contest",
  briefUrl: "https://sovereignengineering.io/contest",
  announcementId: "2ba7d8b0dfdf550e4a883ac1ac4b1425fa6f514933010a30c1b4e9c79bc536f0",
  opensAt: unix("2026-05-26T00:00:00Z"),
  // End of June 15 in DEADLINE_TIME_ZONE.
  closesAt: unix("2026-06-16T11:59:59Z"),
  hashtag: "SovEng",
  // The rule the judges saw entries under. Keep it so the archive matches.
  entryRule: "hashtag-or-mention",
  judges: JUDGES,
  // Existing ratings were published under this namespace. Do not change it.
  ratingNamespace: "io.sovereignengineering.tshirt",
  // Clear entries that neither used the hashtag nor tagged the official account.
  include: [
    "nevent1qqsq8tqdyx27al0pkaf85p47s6hgt33wlg202tgh4t3mq33u972s5ucs8he9g",
    "nevent1qqszg2xejhjp3gcgz5hlfd7w2hpw94d4mffj2xgwxjn3dr5lzjx83hqqqdwtd",
    "nevent1qqspf4t46uvyvhace5d2tgulu869sedpy52undje0tmz8c5whjm5lss8z9xnw",
    "nevent1qyv8wumn8ghj7un9d3shjtnywfjkzmtfw35zuar09uq32amnwvaz7tmjv4kxz7fwv3sk6atn9e5k7tcpzemhxue69uhhyetvv9ujumt0wd68ytnsw43z7qghwaehxw309aex2mrp0yh8qunfd4skctnwv46z7qgewaehxw309aex2mrp0yhx6mmddaehgu3wwp5ku6e0qyfhwumn8ghj7ur4wfcxcetsv9njuetn9uqsuamnwvaz7tmwdaejumr0dshsz9nhwden5te0wfjkccte9ejxjar5duh8qatz9uqzp67pfc3gn45mhzdlkl47wllz2yqmfep98z9xyfcsl9jjhas4d6ftmnca3s",
    "nevent1qqszsgxda3e40f4sqarw05cmnedzlvwm89l5pdxd9tcd0jh8mlxsk6gpr9mhxue69uhhqun9d45h2mfwwpexjmtpdshxuet59upzqx9kszxf8zthrud6m8gwtzc9dpgz5766wk6w775yenke5n49kchuqvzqqqqqqykz3dgj",
  ].map(eventId),
  // Notes the official account acknowledged by mistake.
  exclude: [
    "nevent1qgsr3lnm9dfpteq209tgjgzc3dvgd43p0fp4wrpgcz3jud43yghfq8sqyp80whqxxnuez4r8eyc8y6fas88l3e9krst5aqetkqk074qtdug3yvr3rnl",
    "nevent1qgstdp3mrrh5ttnvjjvx6psufgwjf5l8c6hxw7y5ej4r4sy2p8s4vmqqyrk0fejvj7kce2qae3ldyn865dsqsxj0tqxmllf3d34d0tzkysfv55udxp5",
    "nevent1qgsdjyv3uv8qq3ztjskqaqk263ctx2h3w9mycgn4hmstmxfh0m75qagqypcty3rqh6s457q92tfc382tq930dhrnp9qsmd4gqnzne9ww2lyz7u290v4",
    "nevent1qgs22efqy7xhup8dujy0a6ae4kka0jknwvmrjjlf55373ln2xnpk4ncqyrnwtfmfaarpwsds2jt3ckt3cyty8qrxgenat6h60zlkhcqv6zze5naqggm",
    "nevent1qgsxhyetsv4ghqpplw2nszmdwfrtwpjdpdnukg9thjhfrl77rrfvg7sqyqv49avrnm4xcwq08r8tejwj2h6wmfv837z2gltfr5necegwk0p4zfzqdq9",
    "nevent1qgswc7d4dz775c72vzgltwztp33ecy9qjx0pwhaqnfx7x920s2gx7fgqyzzuujl4arurnag24t9vs6qcrtyw6959yc94rmmvkqj2s7zz2nz5s4ltn89",
    "nevent1qgszf5mgc9qwuek4tfhq0t3j9qxny0nrxvthcetgfv0g9m27euqdx9cqyz94e6k6fs67ys895p3nj35czgedrdfssxawme24qn5wf98dneaevp4gqat",
    "nevent1qgsxurmn0quhy9dvykudd2rqawgaa6x9arltlenw4ka99ymw90mf3agqyqhhyxmym06wqcd5cusln36nzlz6n7csee3rspd6tzkw8uxgdeq9j6838a9",
  ].map(eventId),
  excludeAuthors: [ORGANIZER_PUBKEY],
  resultsPublished: true,
  previewArtwork: "scripts/og-artwork/sec-08.webp",
  previewImages: {
    "50cb2eed59b6fecf0c315cdff4ce62503b4ece87a8e7da6e49b088ebfcd18b33":
      "https://image.nostr.build/77a1d73c39c2011785f8d16bddd3e1c7ff99c4bf6aa275f8965b5249b3b3cd9a.jpg",
  },
};
