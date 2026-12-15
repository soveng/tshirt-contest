import { nip19 } from "nostr-tools";

/** Decodes an npub to a hex pubkey. */
export function npub(ref: string): string {
  const decoded = nip19.decode(ref);
  if (decoded.type !== "npub") throw new Error(`Not an npub: ${ref}`);
  return decoded.data;
}

/** Decodes a nevent or note to a hex event id. */
export function eventId(ref: string): string {
  const decoded = nip19.decode(ref);
  if (decoded.type === "nevent") return decoded.data.id;
  if (decoded.type === "note") return decoded.data;
  throw new Error(`Not an event reference: ${ref}`);
}

/** Every contest closes at the end of its deadline day here, the last time zone to reach it. IANA names UTC-12 "Etc/GMT+12". */
export const DEADLINE_TIME_ZONE = "Etc/GMT+12";

/** What every contest is called next to its edition, as in "SEC-09 / T-shirt contest". */
export const SERIES_NAME = "T-shirt contest";

export const OFFICIAL_PUBKEY = npub("npub1s0veng2gvfwr62acrxhnqexq76sj6ldg3a5t935jy8e6w3shr5vsnwrmq5");

/** The organizer judges but never enters. */
export const ORGANIZER_PUBKEY = npub("npub1dergggklka99wwrs92yz8wdjs952h2ux2ha2ed598ngwu9w7a6fsh9xzpc");

export const JUDGES = [
  ORGANIZER_PUBKEY,
  npub("npub1l2vyh47mk2p0qlsku7hg0vn29faehy9hy34ygaclpn66ukqp3afqutajft"),
  npub("npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm"),
  npub("npub1tdc9um9kqfp9cqvjqtwswzsvqzdsgzkpn9swamed3286kfwpaljsrr8r0y"),
];

/** Relays the app reads entries from and publishes ratings to. */
export const RELAYS = [
  "wss://relay.damus.io/",
  "wss://nos.lol/",
  "wss://relay.primal.net/",
  "wss://nostr.mom/",
  "wss://relay.ditto.pub/",
  "wss://relay.nostr.net/",
  "wss://nostr.wine/",
];

/** Relays for profiles and relay lists. */
export const LOOKUP_RELAYS = ["wss://purplepag.es/", "wss://index.hzrd149.com/"];

/** Converts an ISO 8601 time to unix seconds. */
export function unix(iso: string): number {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Not an ISO 8601 time: ${iso}`);
  return ms / 1000;
}
