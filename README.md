# SovEng t-shirt contests

Browse current and archived [Sovereign Engineering](https://soveng.com) t-shirt contests at [tshirt.soveng.com](https://tshirt.soveng.com).

The gallery loads its archive first, then adds live Nostr events for contests that are not final. Contest entry rules live in `src/contests/`.

The four judges sign in with a NIP-07 extension and rate entries from one to five stars. Ratings are public, signed NIP-32 events. Final contests are read-only, and results appear only after `resultsPublished` is enabled. Random gallery order stays fixed until the next click, with new live entries added after the shuffled cards.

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

The Daily snapshot workflow runs at 06:00 UTC and supports manual runs. It snapshots and copies media for every contest that is not final, runs `npm run check` when the archive changes, then commits changed files under `public/` to `master` using GitHub's built-in token. It needs no added secrets.

## Link previews

`npm run build` writes static title, description, canonical and social tags for each contest. The root previews the current contest; `/judges` and `/results` keep the legacy contest preview. Public URLs use `https://tshirt.soveng.com`, or `VITE_SITE_URL` when set.

Run `npm run generate:og` after changing a contest's name, results status, archived ratings or entry images. It creates 1200 × 630 PNG cards under `public/og/` using each contest's `previewArtwork`, theme tokens, brandmark and bundled EB Garamond and DM Mono fonts. SEC-08 uses the original poster converted to lossless WebP; portrait artwork fits intact on the left. Published contests show their three podium winners in rank order, using the gallery's scoring rules. Other contests show their first three archived entries. Preview tiles use each entry's first image unless the contest's `previewImages` selects another original image URL for that entry ID. Commit the cards with the contest change. Font licenses live in `scripts/fonts/`.
