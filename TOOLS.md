# Tools

Add a row before using a new tool.

| Objective | Tool | Packaging | Role | Status |
| --- | --- | --- | --- | --- |
| Build and dev server | Vite | npm dev dependency | app | chosen |
| UI | React, react-router | npm dependency | app | chosen |
| Styling | Tailwind CSS 4 | npm dev dependency | app | chosen |
| Nostr store, relays, accounts, rendering | applesauce (core, relay, loaders, accounts, content, react) | npm dependency | app, scripts | chosen |
| Nostr encoding and signatures | nostr-tools | npm dependency | app, scripts | chosen |
| Image resizing, OG images | sharp | npm dev dependency | scripts | chosen |
| Social preview artwork | Image generation | built-in tool | design | chosen |
| Unit tests | Vitest | npm dev dependency | checks | chosen |
| DOM interaction tests | Happy DOM | npm dev dependency | checks | chosen |
| Viewport and interaction checks | Playwright with local Chrome | cached npm package, one-off | checks | chosen |
| Run TypeScript scripts | tsx | npm dev dependency | scripts | chosen |
| Lint, file size, complexity | ESLint with typescript-eslint | npm dev dependency | checks | chosen |
| Repeated code | jscpd | npm dev dependency | checks | chosen |
| Line budgets | `scripts/budgets.sh` | own | checks | chosen |
| Contest names and colors in one place | `scripts/guard.sh` | own | checks | chosen |
| Shell script lint | shellcheck | local install | checks | chosen |
| Run `npm run check` on pushes and PRs, archive live contests daily | GitHub Actions | `.github/workflows/` | checks, archive | chosen |
| Validate workflow syntax and shell commands | actionlint | local binary, one-off | checks | chosen |
| Unused files, exports, deps | knip | `npx`, one-off | cleanup | chosen |
| applesauce docs for agents | applesauce MCP server | `.mcp.json` | docs | chosen |
| Relay queries by hand | nak | local install | ops | chosen |
| GitHub | gh | local install | ops | chosen |
| Deploy | Vercel Git integration | existing project | production | chosen |
| Deploy from the CLI | Vercel CLI | npm | none | rejected: no project access |
| Media storage on Blossom | Haven at haven.sovereignengineering.io, applesauce-signers | own server, npm dependency | archive | later: needs a NIP-46 signer for the official account |
| Copy entries to our relay | Haven outbox relay | own server | none | rejected: it only accepts the owner's events |
