# SovEng t-shirt contests

![How contest data reaches the gallery](docs/data-flow.svg)

Browse current and archived [Sovereign Engineering](https://soveng.com) t-shirt contests at [tshirt.soveng.com](https://tshirt.soveng.com).

Each contest lives at `/<contest id>`, for example `/sec-09`, with `/results` and `/judges` pages under it. `/` opens the current contest.

The gallery loads the contest's archive from `public/data/` first. For contests that are not final, it then adds live Nostr events from `RELAYS` in `src/contests/shared.ts`. An entry its author deletes stays in the gallery with a "Deleted by author" mark. Random order keeps its shuffle until the next click, and new live entries go after the shuffled cards.

Each contest's judges, listed in `judges` in its file, sign in with a NIP-07 extension and rate entries from one to five stars. Ratings are public, signed NIP-32 events. Final contests are read-only, and results appear only after `resultsPublished` is enabled.

Built with [applesauce](https://applesauce.build), React, and Tailwind. Contribution rules live in [CONTRIBUTING.md](CONTRIBUTING.md).

## Run locally

Use Node 24, the version CI uses.

```bash
npm install
npm run dev     # http://localhost:5173
npm run check   # lint, tests, duplication, guard, budgets and build
```

A local server publishes real ratings to `RELAYS`. Never test rating with a judge's key.

## Add a contest

1. Copy `src/contests/sec-09.ts` to a new file, such as `src/contests/sec-10.ts`. Rename the exported constant to match, and fill in every field:
   - `id` is the URL path and the archive file name.
   - `closesAt` is the last second of the deadline day in UTC-12. A January 7 deadline closes at `2027-01-08T11:59:59Z`.
   - `ratingNamespace` must be new, so ratings from other contests never count.
   - `entryRule` is `hashtag-and-mention` for new contests. A note must use the hashtag and tag the official account.
   - `previewArtwork` points at a new image in `scripts/og-artwork/`.
2. Import the contest in `src/contests/index.ts` and add it first in `CONTESTS`. The first contest is the current one.
3. Update the tests that name the current contest: `src/contests/index.test.ts` and `scripts/site-meta.test.ts`.
4. Build its archive and preview card. `generate:og` needs a stored copy of each image it shows, so rerun `media` if it reports images without a copy.

   ```bash
   npm run snapshot -- sec-10
   npm run media -- sec-10
   npm run generate:og
   ```

5. Run `npm run check`. Commit the contest file, the artwork, `public/data/`, `public/media/` and `public/og/` together.

In `src/`, contest names such as `sec-10` may only appear in `src/contests/` and tests. `npm run check` fails otherwise.

## Exclude or include an entry

An entry is a kind 1 note inside the contest window, with an image and no video, that passes the entry rule. Three lists in the contest file adjust that:

| List | Effect | Value |
| --- | --- | --- |
| `exclude` | Hides one note that passes the rule | `nevent` or `note`, decoded with `eventId` |
| `excludeAuthors` | Hides every note from one pubkey | `npub`, decoded with `npub` |
| `include` | Adds a note that missed the rule | `nevent` or `note`, decoded with `eventId` |

Add a comment above each list, or each group of notes, that says why, as `src/contests/sec-08.ts` does. The snapshot never stores a note that is already excluded. A note archived before its exclusion stays in `public/data/`, but the gallery, results and preview cards skip it.

`npm run snapshot` prints the ids of notes that judges rated but the archive lacks. Those are candidates for `include`.

Changing the lists after judging starts changes the results. Agree on any change with the organizer first.

## Publish results

1. After `closesAt`, run `npm run snapshot -- <id>` and `npm run media -- <id>` once more, so the archive holds every final rating.
2. Set `resultsPublished: true` in the contest file. Set it only after `closesAt`, because the results page, the meta description and the winners card switch as soon as it is set. After `closesAt` it also makes the contest final:
   - rating is disabled;
   - the gallery stops reading live events;
   - the daily workflow skips the contest.
3. Run `npm run generate:og`. Published contests show their three podium winners on the preview card.
4. Run `npm run check`, commit, and merge to `master`.

## Archive

```bash
npm run snapshot -- sec-08   # signed events into public/data/sec-08.json
npm run media -- sec-08      # image copies into public/media/
```

The snapshot pages through every relay in `RELAYS` and keeps only events whose signatures verify. It stores entries, the judges' ratings, author deletions and profiles. A run never removes stored entries, ratings or deletions. A newer profile replaces the older one.

The media script stores two WebP sizes of each entry image in `public/media/`. It keeps the originals outside the repo, in `$MEDIA_ORIGINALS_DIR`, by default `../tshirt-contest-archive/originals`. Images that fail to download keep their original URL and are retried on the next run. [CONTRIBUTING.md](CONTRIBUTING.md#checks) lists the evidence a data change needs.

The Daily snapshot workflow runs at 06:00 UTC and supports manual runs. It snapshots and copies media for every contest that is not final, runs `npm run check` when the archive changes, then commits changed files under `public/` to `master` using GitHub's built-in token. It needs no added secrets. It does not run `generate:og`, so preview cards of live contests change only when someone runs it.

## Deploy

Every push to `master` deploys through the Vercel Git integration. There is no Vercel CLI step.

The old domain, tshirt.sovereignengineering.io, redirects permanently to tshirt.soveng.com through `vercel.json`. Its root goes to `/sec-08`, the contest it served.

## Link previews

`npm run build` writes static title, description, canonical and social tags for each contest. The root previews the current contest; `/judges` and `/results` keep the SEC-08 preview (`LEGACY_CONTEST_ID`). Public URLs use `https://tshirt.soveng.com`, or `VITE_SITE_URL` when set.

Run `npm run generate:og` after changing a contest's name, entry lists, results status, archived ratings or entry images. It creates 1200 × 630 PNG cards under `public/og/` using each contest's `previewArtwork`, theme tokens, brandmark and bundled EB Garamond and DM Mono fonts. SEC-08 uses the original poster converted to lossless WebP; portrait artwork fits intact on the left. Published contests show their three podium winners in rank order, using the gallery's scoring rules. Other contests show their three oldest entries. Preview tiles use each entry's first image unless the contest's `previewImages` selects another original image URL for that entry ID. Commit the cards with the contest change. Font licenses live in `scripts/fonts/`.
