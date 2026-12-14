# Style

TypeScript, React 19 and Tailwind 4. ESLint and the TypeScript compiler settle formatting questions they cover. Keep unrelated formatting out of a diff.

## Naming

| Thing | Rule | Example |
| --- | --- | --- |
| React component files | PascalCase, one component per file | `GalleryCard.tsx` |
| Other files | lowercase kebab-case | `entries.ts`, `generate-og.mjs` |
| Functions, variables | camelCase, named for what they are | `scoreSubmissions` |
| Predicates | read as a question | `isEntry`, `hasHashtag` |
| Constants | `SCREAMING_SNAKE_CASE` for module-level fixed values | `RELAYS` |
| Types | PascalCase, no `I` prefix | `Contest`, `Snapshot` |
| Hooks | `use` followed by the thing returned | `useSubmissions` |

Use familiar Nostr terms: event, note, relay, pubkey, npub, nevent, tag. Use one name per thing across the codebase. Include units in numeric names when they are ambiguous, such as `timeoutMs`.

## Code

- Pure decisions take explicit inputs, including the current time as `now` in unix seconds.
- Keep I/O at the edges. A function either decides or does I/O, not both.
- Start concrete. Add an abstraction only when a second real caller needs it.
- Events from relays stay untrusted until `verifyEvent` passes. Keep signed fields untouched.
- Throw errors with context. Never log secrets.
- Scripts print data on stdout and diagnostics on stderr.
- Prefer `undefined` for an absent value and a thrown error for a failure.
- No `any`. No non-null assertions outside tests unless the invariant is named in a comment.

## React and Tailwind

- Components render. Hooks fetch and derive. Rules live in `src/core/`.
- Use theme tokens from `src/index.css` only. Hex colors appear nowhere else in `src/`.
- When a class string appears more than twice, make it a component in `src/components/ui.tsx`.
- Give images `width` and `height` when known so the layout does not shift.
- Use real `<button>` and `<a>` elements with labels. Every image has an `alt`, empty when decorative.

## Comments

Comments explain only what the code cannot, such as why a boundary is inclusive or why a namespace must not change. Keep them short and plain. No em dashes.

## Tests

- Name each test for what it asserts: `closesAt is inclusive and closesAt + 1 is not`.
- Keep tests next to the code as `*.test.ts`.
- Pure rules get a small table of inputs with independent expected results.
- Build test events with a local helper. Sign them with a fresh key from `generateSecretKey` when signatures matter.
- Pass time explicitly. No real timers or network in tests.
- Test behavior, not text or markup structure.
