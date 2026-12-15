import { useState } from "react";
import { getDisplayName, getProfilePicture } from "applesauce-core/helpers";
import { nip19 } from "nostr-tools";

import { useProfile } from "../app/hooks";

function shortNpub(pubkey: string): string {
  const npub = nip19.npubEncode(pubkey);
  return `${npub.slice(0, 10)}…${npub.slice(-4)}`;
}

/** A profile picture, or the first letter of the name when there is none or it fails to load. */
function Avatar({ picture, name, size }: { picture: string | undefined; name: string; size: number }) {
  const [failed, setFailed] = useState(false);
  const box = { width: size, height: size };
  if (!picture || failed) {
    return (
      <span style={box} className="flex shrink-0 items-center justify-center rounded-full border border-line font-mono text-[11px] text-dim uppercase" aria-hidden>
        {Array.from(name)[0]}
      </span>
    );
  }
  return <img src={picture} alt="" width={size} height={size} style={box} onError={() => setFailed(true)} className="shrink-0 rounded-full object-cover" />;
}

/** An entrant's or judge's picture and name from their kind 0 profile. */
export function Author({ pubkey, size = 24 }: { pubkey: string; size?: number }) {
  const profile = useProfile(pubkey);
  const name = getDisplayName(profile) || shortNpub(pubkey);
  const picture = getProfilePicture(profile);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {/* The key starts a new picture without the failure of the last one. */}
      <Avatar key={picture} picture={picture} name={name} size={size} />
      <span className="truncate">{name}</span>
    </span>
  );
}
