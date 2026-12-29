# Development

## Browser preview

Start with Node.js 22.13+ (22 LTS), or 24+, and Python 3.10+, then `pnpm install --frozen-lockfile`. These are the supported development baselines; lower versions have not been checked. The browser tools use installed stable Google Chrome with sandboxing and a fresh automation profile. This avoids the older Chromium build bundled with Playwright 1.64.1. Install Chrome if it is missing (`pnpm exec playwright install chrome`); Linux hosts can use `pnpm exec playwright install --with-deps chrome`. Keep Chrome updated. These checks do not use a personal browser profile.

`pnpm dev` starts http://localhost:4795/home/, bound to this computer only. `/home/` serves `app/`, the same source used in the signed widget. Arrow keys, Enter and Escape mirror remote navigation. Device controls report that they require the TV; no success is simulated.

`pnpm dev:public` serves the same interface using only the bundled public fonts, even when paid Pangram files exist locally. For a contributor's fresh clone, use the README and `docs/for-agents.md`; the signing/device setup below describes the reference machine and needs adaptation for another owner.

For the optional Serif browser preview, run `pnpm dev:public` and open [the Serif preset](http://127.0.0.1:4795/home/?preview=serif). It starts with Museums · 5 min, Horizon, Manrope and icon controls. The large clock and compact favourites overlay full-screen art. With Pillow installed for Python 3, the public preview server fetches public-domain works from The Met, Cleveland Museum of Art, the Art Institute of Chicago, SMK (National Gallery of Denmark) and the Wellcome Collection. The server keeps the five latest images and recent IDs in ignored `.local/museum/`. The preview shows a bundled work while waiting or when offline. Online requests are disabled on ephemeral test servers and outside the public-font server. The widget can rotate bundled art offline. Changes stay in `cleanframe.preview.serif.v1` on that origin. Remove the query string to return to the normal preview. Run `node scripts/check-serif.mjs` to test navigation and preference isolation and capture both viewport sizes in `.local/qa/`.

All UI assets, public fonts and the 34 wallpapers are bundled. This private build also includes the three locally installed Pangram families through an ignored build overlay; their binaries are not in the public source tree. Glass materials and blurred panel backgrounds are rendered ahead of time; see app/assets/wallpapers/README.md.

## Runtime map and compatibility

- `app/index.html` loads the device adapter, gallery/font/palette catalogues, `assets/icons/metrics.js` and `main.js`, with `style.css`.
- `main.js` owns the List, Dock and Horizon layouts, panel stack, focus, preferences and wallpaper timers. `device.js` owns installed-app discovery and Tizen calls. Keep device details in that adapter.
- The logical stage is 1920 x 1080, scaled uniformly to the viewport. Check at 1920 x 1080 and 1280 x 720. Glass geometry and cached materials must stay aligned.
- Preferences use localStorage key `cleanframe.home.v1`, with a fallback read from `cleanframe.shore.v1`. Legacy fields are `dock`, `wallpaper`, `mode`, `lastApp` and `theme`. The 0.6 migration preserves app order, wallpaper, rotation and selection. Legacy `list` becomes Dark / List / Type; `shore` and `grid` become Photo / Dock / Glass. Appearance axes are stored separately. A saved dynamic app keeps its real app ID and name; discovery refreshes the installed catalogue. Keep migration checks when changing this format.
- `window.ShoreQA.state()` and `.where()` expose state and focus for browser tests. `minuteMs` can shorten rotation intervals in an isolated browser test.

The tested target is the Tizen 9.0 TV in [TV status](tv-status.md); [contributor reports](compatibility.md) cover other TVs. The manifest’s `required_version="5.0"` admits Tizen 5.0 and later for web installation. It is an installation floor, not proof that every device flow works on every admitted TV. Current-source and adapted-build reports are identified separately in the compatibility table; Tizen 4.0 remains an owner experiment. The exact reference TV Chromium/WebKit engine version has not been recorded. `pnpm lint` uses ESLint's ES5 grammar for all runtime JavaScript and checks undefined names, unused code and dynamic evaluation. This does not check DOM/CSS or TV API availability; verify new APIs on the target before claiming support. The CSS guard rejects `inset` and flex `gap` declarations; use explicit top/right/bottom/left edges and child margins. The child-margin spacing targets the older engine reported in PR #11. The manifest minimum was lowered separately from those rendering changes. Geometry checks cover all three Home layouts, all three control modes and the fixed preview across Settings and its panels; they do not establish TV compositor support. Tooling stays in development dependencies and outside the widget. See [ESLint's language options](https://eslint.org/docs/latest/use/configure/language-options).

`pnpm check` and `pnpm check:device` are offline. The latter uses a synthetic Tizen API and clock; its name does not authorise or perform a device connection.

Keep material rendering in the development tools. See [asset generation](assets.md) and [testing](testing.md).

## Local TV tools and signing

This Mac's setup lives under `.local/` and is excluded from Git:

- `tizen-sdk/`: official Tizen SDK command-line tools, embedded Java and SDB.
- `certificates/private/`: Samsung-issued author/distributor certificates, private keys, protected PKCS12 files and their generated password.
- `certificates/ca/`: CA certificates from Samsung's Certificate Extension.
- `device.json`: TV host address.

`pnpm package` builds the widget from `app/` and signs it with an existing official SDK profile. It does not rewrite `profiles.xml`, certificate paths or SDK configuration. It writes `dist/CleanFrame-unsigned.wgt` and promotes a successful build to `dist/CleanFrame.wgt`. Each attempt uses a fresh ignored `dist/signed-*` folder, retained for inspection; a failed attempt keeps the previous successful widget. Check the packaging exit status before installing, since `tv:install` does not establish that this is the latest source build. `scripts/font_assets.py` adds only the six approved local Pangram files when complete pairs are available, plus their generated CSS/catalogue. It never copies private fonts into `app/`. Public checkouts use Manrope, Allo, Geist and Newsreader.

For another owner, copy `signing.example.json` to `.local/signing.json` and replace its placeholders with the installed SDK path, certificate profile name and the package/application IDs generated by the official project wizard. An existing local config must explicitly select `profile`; the maintainer default applies only when no config exists. Paths may be absolute or relative to the repo; `~` is supported. The SDK path resolves symlinks before invoking its tools. If the SDK launcher fails on spaces in its real installation path, select a space-free SDK installation; a repository symlink can still contain spaces. The password filename remains unresolved so the no-follow check can reject a symlink. The example contains no real credentials. Both identity fields must be set together. Packaging changes only these two attribute values in the generated manifest; tracked source and the maintainer's identity remain unchanged. The installed app reads its own identity from Tizen when filtering All apps. Native Home helpers retain their separate reference-machine guards and must be reviewed independently.

Select the profile's existing `profiles.xml` through the official SDK configuration if needed; see [Samsung's CLI configuration and packaging documentation](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html). Certificate Manager can store certificates in its own folders. CleanFrame uses those existing paths without moving or rewriting them.

`pnpm export:public` is a separate offline, unsigned export. It always disables the proprietary overlay, includes the project/third-party notices and writes `dist/CleanFrame-public-unsigned.wgt`. It reads no signing credentials and contacts no TV. Use it for public build preparation; `pnpm package` on this machine remains a personal build that can contain paid fonts. Asset release checks are listed in `docs/public-release.md`.

Leave `password_file` as `null` or omit it to use the SDK's saved password access. No extra plaintext copy is required. An unexpected password prompt fails immediately; configure password access in the official tools or explicitly select a password file. The optional file must be owned by the current user, have mode `600` or `400`, and reside in `.local/` or outside the repo. A symlink at the final filename and files inside `app/` or `.git/` are rejected; parent symlinks are resolved before the location check. This fallback supplies one password to at most two certificate prompts and declines password-saving prompts; use SDK-managed access for certificates with different passwords. SDK signing output is suppressed so credentials cannot enter diagnostics. Fixed validation messages identify password-prompt, timeout, failed-command, missing-signature and identity errors without copying SDK output.

With no `.local/signing.json`, the original maintainer defaults remain: `.local/tizen-sdk`, profile `FrameHome`, the source manifest identity, and the existing private password file if present. Its permissions must satisfy the same checks. The SDK must already be configured; automatic SDK/profile repair has been removed. Actual signing with an owner's certificates requires a separate local check; offline tests use a fake SDK.

The initial custom XML-signature implementation was rejected by the TV. Use the official SDK packager for future builds; the installed test was signed with Tizen CLI 2.5.25.

### Public-collection API keys

Keyless sources (The Met, Cleveland, Art Institute of Chicago, SMK and Wellcome Collection) need no setup. Keyed sources are optional: copy `sources.example.json` to `.local/sources.json` and paste the free keys it lists (Harvard, Smithsonian via api.data.gov, Europeana). `packaging` injects the keys from `.local/sources.json` into the widget as a generated `assets/api-keys.js` (never stored in `app/`), and the public export (`pnpm export:public`, `include_private=False`) ships an empty `window.CLEANFRAME_KEYS`, so no key reaches a public download. A source whose key is absent or empty is skipped at runtime with no error. Museum keys are query-string tokens, not secrets like signing passwords, but they still stay in ignored `.local/`.

## Owner setup notes

- On Windows 11, the [S90F contributor](https://github.com/nthnclrk/CleanFrame/pull/50) used a separate signing tool. Clone to a short path and check that `python3 --version` runs Python instead of opening the Store. The shared signing script uses POSIX terminal modules, including `pty` and `termios`. Use macOS or Linux for that script and its tests. The Windows packaging fork hasn't been validated here.
- If a Mac loses its developer connection, the [QN85B owner](https://github.com/nthnclrk/CleanFrame/pull/59) found that quitting Samsung Certificate Manager freed the local SDB port. Save any work there first.
- If a TV stays offline, record your SDK and SDB versions. The [TU6985 report](https://github.com/nthnclrk/CleanFrame/pull/38) describes a connection with 4.2.25 after 4.2.36 failed. Other owners have used 4.2.36 successfully.

## Another checkout or Mac

Install the official [Samsung TV SDK](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html) and select its path in `.local/signing.json`. The signing runner uses POSIX terminal/process APIs and is supported by these tools on macOS/Linux; Windows needs its own adapted runner. To retain in-place updates to your own existing app, securely transfer its author certificate and password. Keep those credentials local.

For new certificates, use Samsung's [certificate setup](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html). The distributor certificate must include the target TV's DUID. A generic emulator certificate does not establish compatibility with this consumer TV.

Create `.local/device.json` with:

```json
{"host": "YOUR_TV_IP_ADDRESS"}
```

For developer access, connect the TV and Mac to the same network, enable Developer Mode in Apps → App Settings → 12345 and enter the Mac's local address. Fully restart the TV if the developer port remains closed.

## Install and launch

`pnpm tv:install` uploads the signed widget with a unique build filename and calls Samsung's `vd_appinstall` command. It checks for `install completed` and confirms the app appears in the installed-app list. `sdb install` on this TV only uploaded the widget and did not install it.

`pnpm tv:launch` opens the selected app. It does not change startup defaults. The TV tools use the SDK path and identity selected in `.local/signing.json`, falling back to the reference SDK and source manifest. Before any install connection, the installer checks the signed widget's identity and private-file policy. Changing an installed app's identity creates a different application; preserve existing identity and author certificates for updates. These tools remain reference installation commands, not an unattended installer for every TV.

## Sources

- [Samsung developer connection steps](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html)
- [Samsung app-launch sample](https://github.com/SamsungDForum/LaunchApp)
- [Samsung remote input guide](https://developer.samsung.com/smarttv/develop/guides/user-interaction/remote-control.html)

## Native Home and recovery

The [experimental 2020 LS03T profile](../scripts/native-home/frame-2020/README.md) is separate owner-configured source for one reported firmware. It does not change the reference helper below, and its packaging, signing, model preflight and transport still need an owner-reviewed procedure. The repackaged templates have not been deployed.

Native Home/startup was configured separately from the app installer. Physical Home from Netflix is confirmed. The one-shot helper runs as the SDK user. See scripts/native-home/README.md and docs/tv-status.md for the tested firmware and pending visual checks.

Query with `python3 scripts/native-home/run.py query`. Restore the saved pre-integration Home/startup values with `python3 scripts/native-home/run.py restore`. The private baseline is `.local/native-home/original.json`; preserve it and do not replace it with the applied state. The legacy `.local/native-home/run.py` command is also retained. Restore before uninstalling CleanFrame or changing its stable app identity.

To rebuild the one-shot helper with this Mac's private verified SDK:

```sh
DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 DOTNET_CLI_HOME="$PWD/.local/native-home/cli" .local/native-home/dotnet-sdk/dotnet build scripts/native-home/Control.csproj -c Release --nologo -p:BaseIntermediateOutputPath="$PWD/.local/native-home/obj/" -o .local/native-home/out
```

The helper's output is not packaged inside the web app. Keep the original values, compiler, runtime output and all device diagnostics ignored.

The Serif preset also activates on a local file URL with the Tizen API available. The packaged app requests art directly from the museums, with bundled works as fallback. It preloads one work, excludes the last 200 displayed museum IDs and uses the current fallback palette. The packaged-path test in `scripts/check-serif.mjs` simulates museum downtime and recovery without contacting a TV. Only the browser preview uses the Mac service. Check all shortcut IDs against the target TV before installation, particularly Plex and Spotify. The Serif gallery defaults to edge-to-edge artwork.
