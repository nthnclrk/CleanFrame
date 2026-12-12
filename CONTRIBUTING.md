# Contributing to CleanFrame

CleanFrame was built for one Samsung The Frame, with very little work on portability. Use it at your own risk and treat it as a starting point for your own version. Forks and adaptations are encouraged. Contributions back to this repo should keep the remote experience simple and state what has actually been tested.

## What fits here

Bring fixes for the shared launcher, reproducible compatibility improvements and setup documentation. Please keep personal layouts, media libraries, connected services, household automations and model-specific native helpers in your fork. A useful device report can stand on its own.

For installation help, start with the [setup guide](docs/agent-tv-setup-guide.md). I can't prepare individual firmware profiles. Check [existing reports](docs/compatibility.md) before submitting a new one. I may adapt part of a contribution into a release, credit the original PR and close it once the work is included.

## Start in the browser

Use the README's public-font setup. Keep changes in `app/` and the maintained tools in `scripts/`. Use your browser to develop interface changes.

```sh
pnpm install --frozen-lockfile
pnpm dev:public
pnpm check
pnpm check:tools
pnpm exec playwright install chrome
CLEANFRAME_PUBLIC_FONTS=1 pnpm check:browser
pnpm check:public
```

Keep runtime JavaScript ES5-compatible. Use existing focus, panel and preference logic. A new CSS/DOM API needs target-device evidence before it becomes a compatibility claim. Keep new dependencies in development tooling unless the runtime need is clear.

## Propose a change

For a bug, describe the trigger, expected result and actual result. Include browser/viewport or TV model and full firmware version. For a new feature, explain the task it helps someone complete from the sofa. Open an issue before changing the app model or introducing a new service dependency.

A pull request should explain the resulting behaviour, the checks run and any untested device result. Include a public-font screenshot for visual changes. Check both List and Dock, single focus, panel Back behaviour and saved-preference recovery when relevant. The TV remote remains the final check for remote feel; browser throttling is only a comparison.

## Device work and privacy

Use your own Samsung account, app identity, author certificate and distributor certificate. Follow the staged setup guide and keep native Home/startup experiments separate from UI work. Each TV owner decides whether and when to permit interruptions or settings changes.

Keep passwords, tokens, signing keys, serial numbers, DUIDs, addresses and original native settings out of issues, screenshots and PRs. Keep a private setup/recovery record. Report security issues through GitHub's private vulnerability reporting if enabled, or an established private channel with the maintainer; do not attach credentials to a public issue.

## Assets and licences

CleanFrame's original code is MIT. Contributions to that code use the same licence. Keep upstream asset licences and source records intact. Add only assets you have permission to redistribute, and explain any required attribution or separate terms. Personal paid fonts stay under `.local/`; the public app must work without them. Review `THIRD_PARTY_NOTICES.md` before adding or replacing a logo, photograph or font.
