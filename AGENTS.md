# CleanFrame

`app/` is the current packaged UI. Read `docs/development.md` and `docs/interaction-behaviour.md` before app changes. For a new contributor or a separate TV installation, also read `docs/for-agents.md`.

Use simple HTML, CSS and ES5-compatible JavaScript for the TV. Node tooling can use modern JavaScript. Preserve remote focus/navigation, preference migrations and cached rendering. Read `docs/assets.md` before changing images, glass geometry or icon sizing; keep live blur and pixel analysis off the TV animation path.

Run `pnpm check` for app changes and `pnpm check:tools` for signing or validation-tool changes. For interaction changes, run the browser preview and `CLEANFRAME_PUBLIC_FONTS=1 pnpm check:browser`; public contributors must not need proprietary fonts. Run `pnpm check:public` and `pnpm export:public` before preparing a public download. Follow `CONTRIBUTING.md` and retain third-party notices.

On a machine that has `forge-bs`, run builds and checks through it from the project root instead of directly; elsewhere, run them as written above. It sends the working tree without Git-ignored files and without `.git`; keep signing files, passwords and device details in ignored `.local/`.

```sh
forge-bs run --on linux -- 'pnpm install --frozen-lockfile && pnpm check'
forge-bs run --on linux -- python3 -B scripts/test-tools.py
forge-bs run --on linux --env CLEANFRAME_PUBLIC_FONTS=1 --out dist/forge-qa -- 'pnpm install --frozen-lockfile && { rc=0; pnpm check:browser || rc=$?; cp -R .local/qa/. "$BS_OUT_DIR"; exit $rc; }'
forge-bs run --on linux --reserve quiet --env CLEANFRAME_PUBLIC_FONTS=1 --out dist/forge-performance -- 'pnpm install --frozen-lockfile && { rc=0; pnpm check:performance || rc=$?; cp -R .local/qa/performance/. "$BS_OUT_DIR"; exit $rc; }'
forge-bs run --on linux --out dist/forge-export -- 'python3 scripts/export-public.py && cp dist/CleanFrame-public-unsigned.wgt dist/public-export.json dist/LICENSE dist/THIRD_PARTY_NOTICES.md "$BS_OUT_DIR"'
```

The `pnpm` commands need Node.js and the pnpm version pinned in `package.json` on the build machine, and the browser and performance checks also need Google Chrome. Send the performance check only when `forge-bs status` shows nothing waiting for Linux, because it reserves the whole machine. `pnpm check:public` reads Git history, which is never sent: it is the one check to run directly in a full Git checkout, and CI runs it too. Real signing (`pnpm package`) also stays off the build machine. Device commands (`tv:*`) are not checks.

Browser/repository tasks do not authorise device access. Read `docs/tv-status.md` before compatibility claims and `docs/agent-tv-setup-guide.md` before a new TV setup. An explicit device task is required even for queries that stage a helper. Announce any installation, app launch or restart; confirm visible results with the owner. Treat native Home/startup writes as a separate task with explicit authority and an exact-value recovery baseline.

On the maintainer's TV, preserve the stable package/application identity, author certificate and existing native Home assignment. For an independent user's signed build, create their own SDK-generated identity and certificates, then select them in ignored `.local/signing.json` using `signing.example.json`; read the signing section in `docs/development.md`. The generated manifest and install/launch tools use that identity; the runtime reads its own ID. Keep the source identity guards intact. Native Home targets and firmware guards need separate review and authority. The TV tools and native helper retain reference-machine assumptions; they are not an unattended installer.

Keep proprietary fonts, signing keys, passwords, device identifiers, addresses, SDKs, recovery values and generated packages in ignored `.local/` or `dist/`. Never commit paid font binaries or publish a private-font widget. Public-code licensing does not replace the terms in `THIRD_PARTY_NOTICES.md`.

On Nathan's Mac, use `~/.local/bin/gh-for-repo` for GitHub CLI work. On another machine, use the contributor's own authenticated GitHub account. Preserve shared or uncommitted work. Use reversible deletion; never reset, force-push or rewrite history without explicit authority. Publication/visibility changes require a separate instruction.
