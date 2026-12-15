# SovEng t-shirt contests

Gallery, judging and results for [Sovereign Engineering](https://soveng.com) t-shirt contests, live at [tshirt.soveng.com](https://tshirt.soveng.com).

![How contest data reaches the gallery](docs/data-flow.svg)

- Each contest lives at `/<id>`, such as `/sec-09`, with `/results` and `/judges` under it. `/` opens the current contest.
- Entries are Nostr notes. The gallery shows the archive committed in `public/data/`, plus live events until the contest is final.
- Judges sign in with a NIP-07 extension and rate entries from one to five stars. Ratings are public, signed events.
- An entry its author deletes stays in the gallery, marked as deleted.

## Run locally

Use Node 24, the version CI uses.

```bash
npm install
npm run dev     # http://localhost:5173
npm run check   # every check CI runs
```

A local server publishes real ratings to the contest relays. Never test rating with a judge's key.

## Docs

- [Running a contest](docs/contests.md): add a contest, exclude or include entries, publish results.
- [Archive and deploy](docs/archive.md): snapshots, image copies, the daily workflow, deploys and preview cards.
- [CONTRIBUTING.md](CONTRIBUTING.md): how changes are made and checked.

Built with [applesauce](https://applesauce.build), React and Tailwind.
