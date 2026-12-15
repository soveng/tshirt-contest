# Archive and deploy

## Archive

```bash
npm run snapshot -- sec-09   # signed events into public/data/sec-09.json
npm run media -- sec-09      # image copies into public/media/
```

- The snapshot reads every relay in `RELAYS` (`src/contests/shared.ts`) and keeps only events whose signatures verify. It stores entries, judges' ratings, author deletions and profiles.
- A run never removes stored entries, ratings or deletions. A newer profile replaces the older one.
- The media script stores two WebP sizes of each image. Originals go to `$MEDIA_ORIGINALS_DIR`, by default `../tshirt-contest-archive/originals`, outside the repo.
- Images that fail to download keep their original URL and are retried on the next run.

## Daily snapshot

A GitHub workflow runs at 06:00 UTC and can be started by hand. For each contest that is not final, it runs the snapshot and media scripts. When the archive changed, it runs `npm run check` and commits the changes to `master`. It does not run `generate:og`.

## Deploy

Every push to `master` deploys through the Vercel Git integration.

## Preview cards

`npm run build` writes the title, description and social tags for each contest. `/judges` and `/results` keep the SEC-08 preview (`LEGACY_CONTEST_ID`). Public URLs use `https://tshirt.soveng.com`, or `VITE_SITE_URL` when set.

Run `npm run generate:og` after changing a contest's name, entry lists, results or images, and commit the cards in `public/og/`. A card shows the three winners once results are published, otherwise the three oldest entries. Each tile uses the entry's first image, unless the contest's `previewImages` picks another.
