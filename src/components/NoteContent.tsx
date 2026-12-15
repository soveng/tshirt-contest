import type { ReactNode } from "react";
import { getDisplayName } from "applesauce-core/helpers";
import type { Mention } from "applesauce-content/nast";
import { useRenderedContent, type ComponentMap } from "applesauce-react/hooks";

import { useProfile } from "../app/hooks";
import { ExternalLink } from "./ui";

function NoteLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <ExternalLink href={href} arrow={false} className="underline underline-offset-4 hover:text-red">
      {children}
    </ExternalLink>
  );
}

function pubkeyFromMention(decoded: Mention["decoded"]): string | undefined {
  if (decoded.type === "npub") return decoded.data;
  if (decoded.type === "nprofile") return decoded.data.pubkey;
  return undefined;
}

function NostrMention({ node }: { node: Mention }) {
  const pubkey = pubkeyFromMention(node.decoded);
  const profile = useProfile(pubkey);
  const href = `https://njump.to/${node.encoded}`;
  if (pubkey) return <NoteLink href={href}>@{getDisplayName(profile) || `${pubkey.slice(0, 8)}…`}</NoteLink>;
  const isNote = node.decoded.type === "note" || node.decoded.type === "nevent";
  return <NoteLink href={href}>{isNote ? "note" : "nostr link"}</NoteLink>;
}

const components: ComponentMap = {
  text: ({ node }) => <span>{node.value}</span>,
  link: ({ node }) => <NoteLink href={node.href}>{node.value}</NoteLink>,
  mention: ({ node }) => <NostrMention node={node} />,
  hashtag: ({ node }) => <NoteLink href={`https://ants.sh/t/${node.hashtag}`}>#{node.hashtag}</NoteLink>,
};

/** Note text with links, mentions and hashtags, cut at maxLength. */
export function NoteContent({ content, maxLength }: { content: string; maxLength?: number }) {
  const rendered = useRenderedContent(content || undefined, components, { maxLength, cacheKey: null });
  if (!content) return null;
  return <div className="min-w-0 leading-[1.5] whitespace-pre-wrap text-dim [overflow-wrap:anywhere]">{rendered}</div>;
}
