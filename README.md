# SovEng T-Shirt Contest — Judging

A small web app for judging the [SEC-08 #SovEng t-shirt design contest](https://sovereignengineering.io/contest).

Entries are pulled from Nostr: a note counts as an entry once the official
[@SovereignEngineering](https://njump.to/npub1s0veng2gvfwr62acrxhnqexq76sj6ldg3a5t935jy8e6w3shr5vsnwrmq5)
account replies to it with an acknowledgement. The four contest judges sign in
with a NIP-07 extension and rate each entry from one to five stars. Ratings are
published as signed NIP-32 label events, and entries are ranked by their average
judge score.

Built with [applesauce](https://applesauce.build), React, and Tailwind.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Archive

```bash
npm run snapshot -- sec-08   # signed events into public/data/sec-08.json
npm run media -- sec-08      # image copies into public/media/
```

Each contest's dates, judges, entry rule and rating namespace live in `src/contests/`. Shared relays live in `src/contests/shared.ts`.

## Link previews

`npm run build` writes static title, description, canonical and social tags for each contest. The root previews the current contest; `/judges` and `/results` keep the legacy contest preview. Public URLs use `https://tshirt.soveng.com`, or `VITE_SITE_URL` when set.

Run `npm run generate:og` after changing a contest's name, results status, archived ratings or entry images. It creates 1200 × 630 PNG cards under `public/og/` using each contest's `previewArtwork`, theme tokens, brandmark and bundled EB Garamond and DM Mono fonts. SEC-08 uses the original poster converted to lossless WebP; portrait artwork fits intact on the left. Published contests show their three podium winners in rank order, using the gallery's scoring rules. Other contests show their first three archived entries. Preview tiles use each entry's first image unless the contest's `previewImages` selects another original image URL for that entry ID. Commit the cards with the contest change. Font licenses live in `scripts/fonts/`.
