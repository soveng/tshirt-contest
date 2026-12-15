# Contributing

Agent-specific rules live in [AGENTS.md](AGENTS.md). Code conventions live in [STYLE.md](STYLE.md).

## Issues

Search existing issues and PRs first.

- Open an issue for a feature, a confirmed bug that needs investigation, or work that outlives the current PR.
- A self-contained fix, cleanup, test or docs change can go straight to a PR.
- Describe the problem and the observable acceptance criteria. Leave implementation choices open unless something constrains them.

Example: a SEC-09 entry posted one minute before the deadline is missing from the gallery. Success means it shows up and a test covers the deadline boundary.

## Branches and commits

- Branch names follow `<type>/<topic>`, for example `fix/sec-08-relays` or `feat/contest-core`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- Each commit builds, passes `npm run check` and can be reviewed alone.
- Aim for at most 200 added hand-written lines per commit, tests included. Keep a coherent fix and its proof together even if it runs longer.
- No AI attribution in commits, PRs or files.

## PR scope

One review question per PR. Keep the change, its test and the docs it affects together. Split changes that can be reviewed, merged and reverted on their own.

Every merge to `master` deploys to production, so each PR must leave the site working.

## Checks

| Change | Required evidence |
| --- | --- |
| Prose or guidance | Verify every claim, link, path and command. |
| Behavior | A test that fails before the fix and passes after. Confirm the test ran. `npm run check`. |
| Dependency | Inspect the lockfile diff. Add or update the row in TOOLS.md. `npm run check`. |
| Contest data | Run `npm run snapshot -- <id>` and `npm run media -- <id>` twice. The second runs leave no diff. Originals stay outside the repo, as [docs/archive.md](docs/archive.md#archive) describes. |
| UI | Check the page with `npm run dev` at 400px and 1280px wide. |

When the baseline already fails, compare against it and report new failures separately.

## Review

Run `git diff --check origin/master...HEAD` and `git status --short` before asking for review.

Ask these questions about the whole PR:

- Could an existing function or a smaller change do the job?
- Does each rule have one owner?
- Would the tests catch the failure the PR fixes?

A clean review may need no changes.

Describe the change, the reason and the evidence. Link the issue with `Refs #N`, or `Closes #N` when the merge finishes it. Add a review focus for risky changes. Leave out empty sections.

## Documentation ownership

Each subject has one authoritative file. Link to it instead of copying.

| Subject | File |
| --- | --- |
| What the app is and how to run it | README.md |
| Running a contest | docs/contests.md |
| Archive, deploy and preview cards | docs/archive.md |
| Agent rules and process | AGENTS.md |
| Contribution policy | CONTRIBUTING.md |
| Code conventions | STYLE.md |
| Tools and why they were chosen | TOOLS.md |

Update the owning file in the same PR as the change it describes.
