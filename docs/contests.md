# Running a contest

Each contest is one file in `src/contests/`. A contest is final once it has closed and `resultsPublished` is set.

## Add a contest

1. Copy `src/contests/sec-09.ts` to a new file, such as `sec-10.ts`. Rename the exported constant and fill in every field:
   - `id` is the URL path and the archive file name.
   - `closesAt` is the last second of the deadline day in UTC-12. A January 7 deadline closes at `2027-01-08T11:59:59Z`.
   - `ratingNamespace` must be new, so ratings from other contests never count.
   - `entryRule` is `hashtag-and-mention`: a note counts when it uses the hashtag and tags the official account.
   - `previewArtwork` points at a new image in `scripts/og-artwork/`.
2. Import it in `src/contests/index.ts` and add it first in `CONTESTS`. The first contest is the current one.
3. Update the tests that name the current contest: `src/contests/index.test.ts` and `scripts/site-meta.test.ts`.
4. Build the archive and preview card. `generate:og` fails on images without a stored copy, so run `media` first.

   ```bash
   npm run snapshot -- sec-10
   npm run media -- sec-10
   npm run generate:og
   ```

5. Run `npm run check`, then commit the contest file, the artwork, `public/data/`, `public/media/` and `public/og/` together.

Contest ids such as `sec-10` may appear in `src/` only inside `src/contests/` and tests. `npm run check` fails otherwise.

## Exclude or include an entry

An entry is a kind 1 note inside the contest window, with an image and no video, that passes `entryRule`. Three lists in the contest file adjust that:

| List | Effect | Value |
| --- | --- | --- |
| `exclude` | Hides one note | `nevent` or `note`, decoded with `eventId` |
| `excludeAuthors` | Hides every note from one author | `npub`, decoded with `npub` |
| `include` | Adds a note that missed the rule | `nevent` or `note`, decoded with `eventId` |

Write a comment above each list saying why, as `src/contests/sec-08.ts` does. The snapshot skips excluded notes. A note archived before it was excluded stays in `public/data/`, but the gallery, results and preview cards skip it.

`npm run snapshot` prints notes that judges rated but the archive lacks. Those are candidates for `include`.

Changing the lists after judging starts changes the results, so agree on it with the organizer first.

## Publish results

1. After `closesAt`, run `npm run snapshot -- <id>` and `npm run media -- <id>` once more to store every final rating.
2. Set `resultsPublished: true`. Do this only after `closesAt`, because results show as soon as it is set. The contest is then final: rating is disabled, live updates stop and the daily snapshot skips it.
3. Run `npm run generate:og`, so the preview card shows the winners.
4. Run `npm run check`, commit, and merge to `master`.
