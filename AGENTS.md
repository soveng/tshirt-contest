# Working on the t-shirt contest gallery

Read [README.md](README.md), then [STYLE.md](STYLE.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Tools and their status live in [TOOLS.md](TOOLS.md).

## Before editing

- State the requested outcome, the behavior to preserve and the smallest proof.
- Trace the real caller to the code that owns the behavior and its tests. Search for helpers, literals and fixtures that already do the job.
- Prefer deleting code, configuring a stock tool or using an existing dependency over adding a mechanism.
- Check uncertain assumptions against the locked package versions. Read the installed source when the docs leave doubt.

## One mechanism per concern

| Concern | Mechanism |
| --- | --- |
| Contest facts (dates, judges, relays, include and exclude lists) | `src/contests/` |
| Contest rules (entries, ratings, media, snapshots) | Pure functions in `src/core/` |
| Relay and signer I/O | `src/nostr/` |
| Contest state for the pages (route, snapshot, live events) | `src/app/` |
| Archive | `npm run snapshot` and `npm run media`, committed under `public/` |
| Deploy | Push to `master`. The Vercel Git integration builds it. There is no Vercel CLI. |
| Local development | `npm run dev` |
| Styling | Tailwind with the tokens in `src/index.css` |

## Scope

Build only what the task and its tests name.
Unexpected input fails loudly with a thrown error and context.
Do not add defensive checks, fallbacks, retries, options or shims for cases nobody listed.
A case found during the work counts only if it happened, in a test, a real run or upstream docs.
Fix a real case with a test that reproduces it.
Stop and ask the owner when a case would change the contest rules, lose archived data or leak a secret.
A case that only might happen gets one line in the PR description and no code.

## Nostr

- Never silently broaden a relay query.
- Never skip signature verification for archived events. Use `verifyEvent` from nostr-tools.
- Never report a publish as successful before a relay accepted it.
- Never implement cryptography. Use nostr-tools and applesauce.
- The archive only grows. A snapshot run never removes stored events.
- An entry its author deletes stays in the archive and the gallery, marked as deleted. Kind 5 events never enter the applesauce event store, because it would drop the entries they point at.

## Budgets

`npm run check` enforces these.

| Limit | Value |
| --- | --- |
| Hand-written TS and TSX, excluding tests | 3,000 lines |
| Any TS or TSX file | 150 lines |
| Function complexity | 8 |
| Test lines | 1.5 times code lines |
| Markdown file at the repo root | 150 lines |
| Repeated code | No 6-line block appears twice |

## Skills

| When | Skill |
| --- | --- |
| Writing a rule in `src/core/` | `superpowers:test-driven-development` |
| Shaping commits | `hashimoto-incremental-commits` |
| New or renamed exports | `hashimoto-api` |
| Before merge | `hashimoto-simplify`, then the simplicity audit below |
| Opening a PR | `file-pr`, without its model credit line |
| Commenting on GitHub | `leaving-pr-comments` |
| Any public text | `unslop` |
| Codebase questions | `graphify` |

## Simplicity audit

Every branch ends with one before merge.

1. `npm run check` passes.
2. A fresh read-only reviewer, without the author's context, reads the diff and the whole repo. It lists findings with file, line and fix, and says so when there are none. It looks for:
   - the same logic, constant or fact in two places;
   - a second way of doing something this file already decides;
   - an option nobody varies, a layer with one implementation, or dead code;
   - a helper used once, or a function more general than its callers need;
   - a check that upstream already guarantees;
   - a test that repeats another or proves little;
   - handling for a case no test names;
   - a function that mixes I/O with decisions;
   - names that break STYLE.md, or comments that repeat the code;
   - docs that no longer match the code.
3. Fix every finding, or say why not in the PR description.

## Process

- Each task is one commit that builds on the previous one and passes `npm run check`. No catch-all commits and no fixup chains.
- Branch names follow `<type>/<topic>`, using the Conventional Commit types.
- No AI attribution anywhere: no co-author trailers, no "generated with" lines and no assistant names in commits, PRs, code or files.
- Before using a new tool, add it to TOOLS.md.
- Keep audits, research notes and test output out of the repo. Test output is the evidence.
- Compressed chat styles apply only to chat. Files, comments and commit messages use full sentences.
- Push, open PRs and merge only when the owner asks.
