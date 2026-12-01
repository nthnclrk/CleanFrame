# 2020 Q80T QLED: device report (web launcher works; native Home not attempted)

Reported 1 December 2026 for **QE55Q80TATXXC**, platform `20_NIKEM_QTV`,
Tizen **5.5**, ARMv7 / 32-bit. This is one owner's adapted installation on a
**QLED model, not a The Frame**. It does not change the upstream package minimum
or establish support for every 2020 Samsung TV.

## Device

| Item | Value |
| --- | --- |
| TV | Samsung 55" Q80T QLED (QE55Q80TATXXC) — not a The Frame model |
| Platform | `20_NIKEM_QTV` |
| OS / architecture | Tizen 5.5, ARMv7 / 32-bit (`cpu_arch:armv7`, `product_version:4.0`) |
| sdbd | `2.2.31`, plugin `3.8.0_TV_REL`, `netcoredbg_support:enabled` |
| Web engine | Exact Chromium/WebKit version not recorded; kept runtime ES5-compatible |
| Firmware | Exact firmware string not supplied in this report |

Developer Mode is enabled and SDB connects on `:26101`. As with other reports, the
developer connection needed a full mains power cycle after enabling Developer Mode.

## Web launcher — recorded evidence

An adapted build was signed with the owner's own SDK-generated application identity
and own Samsung author/distributor certificates, then installed and launched.

| Area | Result on this TV |
| --- | --- |
| Signed web widget | Built with `npm run package` (public fonts). Installed via `vd_appinstall` → `install completed`, confirmed in the installed-app list |
| Launch | `sdb -s <tv>:26101 shell 0 execute <app_id>` → `successfully launched` |
| Render (owner-confirmed) | Dock layout displays correctly — wallpaper, clock and glass dock all render |
| Remote navigation (owner-confirmed) | Left/right Dock navigation works; OK on a tile launches the app (YouTube opened) |

### Build adaptations on this installation

- 24-hour, enlarged clock.
- Art Mode utility removed from the home row — this is a QLED, which has no Art Mode.
- One locally drawn wallpaper added through `scripts/build-materials.mjs`; the five
  registered materials generated normally.
- Home list set to the owner's installed apps, by launch ID read from this TV
  (Netflix, YouTube, Prime Video, Disney+, `Ol7HVEXtqh.6play`, `QY16tZ64E3.francetv`).
  The two French broadcaster apps show as text (no bundled logo).

### Not established on this TV

List layout, the app-chooser's installed-app filtering, long-running/standby
behaviour, and power-on behaviour were not verified.

## Native Home / startup — not attempted

Native Home/startup routing was not attempted, and this report makes no
native-compatibility claim. This is a different model and platform
(`20_NIKEM_QTV`) from the experimental 2020 profile in
`scripts/native-home/frame-2020/`, which is scoped to the LS03T The Frame on a
specific firmware and checks exact firmware and native-file hashes. Running it here
would require widening that guard, and apply/restore share one SDB transport with
no independently verified recovery path on this untested model. The owner's
requirement was full reversibility, so the native method was left out.

### Read-only transport check (no writes)

A read-only probe over SDB found the **arbitrary-command shell is closed** on this
TV: `0 execute`, `applist`, `vd_applist`, `vd_appinstall`, `getduid` and `capability`
work (handled by the sdbd plugin), but arbitrary commands (`id`, `ls`, `vconftool
get ...`) return empty with rc 0. Capability flags: `intershell_support:disabled`,
`appcmd_support:disabled`, `rootonoff_support:disabled`, `sdbd_rootperm:disabled`.

Consequence for native Home on this model: the current Home assignment cannot even
be **read** (`vconftool get db/appfw/home_appid` returns nothing), the helper's
execution transport is unavailable, and — since apply and restore share that
transport — there is **no recovery route**. Per the setup guide's own instruction
("Stop if the reviewed execution and recovery transport is unavailable"), native
Home/startup was not pursued. No writes of any kind were made to the TV.
