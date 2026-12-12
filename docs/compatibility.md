# TV compatibility evidence

Updated 2 November 2026. The web launcher has a Tizen 5.0 installation minimum. This admits older packages; it does not establish that every rendering path, Samsung destination or native Home operation works on every admitted TV. Contributor observations and the maintainer’s checks are listed separately. Tizen 4.0 remains an owner-adapted experiment.

## Recorded results

| TV / platform | Web launcher | Native Home | Evidence |
| --- | --- | --- | --- |
| Maintainer LS03D, Tizen 9, firmware 2130.0 | Installation and selected remote flows confirmed; other checks remain pending | Exact-value restore/reapply and Home from Netflix confirmed | [Maintainer record](tv-status.md) |
| QN43Q60BAFXZA, Tizen 6.5, Chromium 85 | Contributor reports rendering, navigation and hidden-boot work in their adapted fork; this branch reworks the boot path | Contributor reports query/apply/restore/reapply, cold boot and Home from Netflix | [PR #2](https://github.com/nthnclrk/CleanFrame/pull/2), [PR #5](https://github.com/nthnclrk/CleanFrame/pull/5) |
| QA75LS03BASXNZ, Tizen 6.5, Chromium 85 | Contributor reports Dock labels and rounded utility focus fixed in their adapted build | No native Home result supplied | [PR #10](https://github.com/nthnclrk/CleanFrame/pull/10) |
| Another 2025 Frame, Tizen 9 | Contributor reports saved apps, scrolling, Home from Netflix and appearance changes on their 0.6.4 build | Existing assignment retained during that update | [PR #7](https://github.com/nthnclrk/CleanFrame/pull/7) |
| QE55LS03R (2019 Frame), Tizen 5.0, firmware T-MSMDEUC-1500.9, Chrome 63.0.3239.0 | Contributor reports Dock, List, Settings and editor remote checks in their adapted build; upstream retains its existing compositor path; this adapted-build result does not verify the current release | Not tested | [PR #11](https://github.com/nthnclrk/CleanFrame/pull/11) |
| UE43NU7099, Tizen 4.0 | Contributor reports their signed launcher ran; the upstream Tizen 5.0 package remains outside this target | Tested developer transport could not stage/run the helper; no native settings read or written | [PR #8](https://github.com/nthnclrk/CleanFrame/pull/8) |
| QN43LS03BAFXZA, Tizen 6.5, firmware 1720.7 | Contributor reports a derived launcher and Samsung Home escape work | Getter/setter/runtime activation and exact empty-value restoration unverified | [Issue #1](https://github.com/nthnclrk/CleanFrame/issues/1) |
| QA55Q8FAAULXL, Tizen 9, firmware 1300.9 | Contributor reports navigation, launching and saved preferences work | No native experiment; independent recovery unresolved | [Issue #3](https://github.com/nthnclrk/CleanFrame/issues/3) |
| UN65U7900FFXZA, Tizen 9, firmware 1300.8 | Contributor reports installation and navigation work | Helper correctly refuses this untested target | [Issue #9](https://github.com/nthnclrk/CleanFrame/issues/9) |
| UN43M70HAFXZX, Tizen 10, firmware 1203.9 | No launcher result supplied | No verified native Home or restore result | [Issue #1 comment](https://github.com/nthnclrk/CleanFrame/issues/1#issuecomment-6351927784) |
| QN55LS03R (2019 Frame), Tizen 5.0.0, ARMv7; exact firmware not supplied | Contributor reports installation, launcher start, installed-app listing and launching after lowering the manifest in their earlier-source build | No native Home result supplied | [PR #20](https://github.com/nthnclrk/CleanFrame/pull/20) |
| QE65LS03TAUXXH (2020 Frame), Tizen 5.5, ARM32, firmware T-NKMDEUC-2743.0 | Owner reports signed adapted widget, Dock navigation and installed-app launching; saved choices survive updates | Operation/first-screen apply and restore checked on their installation; separate Home route tested through installation/removal and selected commands | [2020 device report and experimental source](frame-2020.md), [PR #22](https://github.com/nthnclrk/CleanFrame/pull/22) |
| UN50AU8000FXZC (AU8000), Tizen 6.5, firmware T-NKLSAKUC-1720.7 | Owner reports their signed build installed and launched with normal remote use | Contributor reports query, apply, exact-value restore and reapply; Home from YouTube and power-on into the launcher; Samsung Home escape after reassignment not tested | [PR #15](https://github.com/nthnclrk/CleanFrame/pull/15) |
| QN55S85FAGXPE (2025 OLED S85F), Tizen 9, firmware T-PTMFUABC-0090-1301.0 | Contributor reports public-font unsigned export signed through Apps2Samsung with a Public certificate, installation and normal remote use | Contributor reports query/apply/restore/reapply using a locally adapted guard, Home from Netflix/YouTube, cold boot and Samsung Home escape | [PR #18](https://github.com/nthnclrk/CleanFrame/pull/18) |
| UE55LS03N (2018 Frame), Tizen 4.0, ARMv7, firmware T-KTM2DEUC-1400.2 | Current main 58ac92a with only a generated-manifest 4.0 override: contributor reports Dock/Glass, editor, installed apps and Samsung Home escape; public fonts | Not attempted; tested shell route closed. List, rotation, Art Mode and long-running behaviour not established | [Issue #17](https://github.com/nthnclrk/CleanFrame/issues/17) |
| TQ50LS03FAUXXC (2025 Frame), Tizen 9, ARMv7, firmware T-PTMFDEUC-0090-1301.0 | A separate third-party web launcher ran; no CleanFrame source/build result supplied | Tested execution and readback routes blocked; no native baseline or writes. Supported power-on option resumed a source rather than the web app | [Issue #16](https://github.com/nthnclrk/CleanFrame/issues/16) |
| QN55Q60BAFXZC, Tizen 6.5, ARMv7, firmware T-NKLBAKUC-1710.0 | No CleanFrame launcher result supplied; a separately signed UI app queried Home as UID 5001 | No verified UID 901 transport or Home-only assignment; same-value operation call failed; saved query predates a later settings change | [Issue #21](https://github.com/nthnclrk/CleanFrame/issues/21) |
| GQ65QN85DBTXZG (QN85D), Tizen 9, ARMv7, firmware 2130.0 / T-PTMDDEUC | Contributor reports adapted CleanFrame-DE 0.6.2 installs, navigates and opens YouTube; last-app autorun works when it was last used | No native writes performed; exact native transport, API contract and restore path unverified | [Issue #24](https://github.com/nthnclrk/CleanFrame/issues/24) |

Contributor reports have not been reproduced by the maintainer. Browser regression checks cannot verify a TV compositor, native Samsung destination, remote feel or cold boot. The exact Q60B production firmware revision remains to be established: its reported `Version` field was a placeholder, alongside a dated build ID. It is not an exact-firmware allowlist entry.

The AU8000 result used a shell-only helper rather than the maintained .NET 6 helper. Arbitrary shell commands returned `closed`, while the tested `appinstall` argument path still executed as the SDK user and `/usr/bin/aul_test` exposed the needed operation. The contributor reported a brief left-shifted image and misaligned colour channels across Samsung Home and YouTube after applying. Restoring the original values did not clear it; a full power cycle did. The cause was not established. The tested route, symptom and result are specific to that owner’s firmware.

The S85F report used a local guard adaptation for `T-PTMFUABC-0090-1301.0`; the maintained guard still refuses that target. Apps2Samsung is the contributor’s signing route, not a separately reviewed replacement for the official SDK workflow in this repo.

For the LS03F, a blocked execution/readback path stopped the experiment before baseline capture. Its source-resume result is distinct from native app startup. These observations concern that tested route and firmware; they do not prove that every 2025 TV has the same limitation.

## Owner reports collected for 0.8.0

These reports describe earlier builds, often modified by their owners. They don't certify 0.8.0. A visible launcher, physical Home, standby resume and startup after power loss are separate observations. A dash means the report didn't establish that result.

| Model and reported firmware | Launcher and controls | Home, power and recovery | Source |
| --- | --- | --- | --- |
| QN55LS03BAFXZX, Tizen 6.5 | List, Dock, focus, Back and restored preferences worked | Home unchanged | [#27](https://github.com/nthnclrk/CleanFrame/issues/27) |
| QN85LS03HWFXZA, 1204.3 | Adapted 0.6.1, Dock and HDMI 1/2 worked. Owner had to reinstall after a later restart | Native Home untested | [#31](https://github.com/nthnclrk/CleanFrame/issues/31) |
| GQ49Q60RGTXZG, 1510.0 | 0.7.0 with local Settings and focus fixes, both layouts worked | Last-app resume worked from standby. Mains loss returned to HDMI and Home still opened Smart Hub | [#46](https://github.com/nthnclrk/CleanFrame/issues/46) |
| QA55QN85DBULXL, 2203.5 | 0.7.0 shortcuts and HDMI chooser worked on Tizen 10 | No verified native route | [#49](https://github.com/nthnclrk/CleanFrame/issues/49) |
| UN50M70HAFXZA, 1242.0 | Stock 0.7.0 with own identity, navigation and Netflix/YouTube worked | Native Home untested | [#56](https://github.com/nthnclrk/CleanFrame/issues/56) |
| QA55LS01TAKXXL, 2743.0 | Stock 0.7.0 with own identity launched and reopened on The Serif. Inputs and layouts untested | — | [#67](https://github.com/nthnclrk/CleanFrame/issues/67) |
| QE55S95BATXXC, 1720.7 | 0.7.0 with an owner-adapted native helper | Home from streaming, standby and mains restart worked. See recovery caveat below | [#68](https://github.com/nthnclrk/CleanFrame/issues/68) |
| QE65LS03FWUXXU, 1301.0 | Fresh launch worked. When already behind a streaming app, Home could hang at a spinner without delivering an app-control event | Back then Home recovered in the owner's setup | [PR #30](https://github.com/nthnclrk/CleanFrame/pull/30) |
| QN32LS03CBFXZA, 2230.0 | Adapted setup, Art Mode and slideshow observed | Home assignment survived power cycle. Two presses from artwork. Later helper and operation-only restore unverified | [PR #36](https://github.com/nthnclrk/CleanFrame/pull/36) |
| UN70TU6985FXZA, 2310.0 | Adapted lineup, navigation, Apps and Samsung Home escape worked | Native Home untested | [PR #38](https://github.com/nthnclrk/CleanFrame/pull/38) |
| LS03D, Tizen 9 | Independent build, input switching and device labels confirmed | — | [PR #43](https://github.com/nthnclrk/CleanFrame/pull/43) |
| LS03T, 2743.0 and QE55Q80TATXXC, Tizen 5.5 | Both owners saw the older menu open visibly when the usual Settings launch gave no UI | See [LS03T notes](frame-2020.md) | [PR #44](https://github.com/nthnclrk/CleanFrame/pull/44), [PR #65](https://github.com/nthnclrk/CleanFrame/pull/65), [PR #66](https://github.com/nthnclrk/CleanFrame/pull/66) |
| QA55S90FAULXL, Tizen 9 | Adapted OLED build signed on Windows 11, launcher and icons visible | Native Home untested | [PR #50](https://github.com/nthnclrk/CleanFrame/pull/50) |
| QE65QN85BATXXH, 1720.7 | Navigation, app launches and saved choices worked | Adapted helper opened Home. Power-on resumed aerial, exact restore unverified | [PR #59](https://github.com/nthnclrk/CleanFrame/pull/59) |
| GQ32LS03CBUXZG, 2230.0 | Owner reports return from apps | Adapted Home worked after power cycle. Independent recovery unverified | [PR #64](https://github.com/nthnclrk/CleanFrame/pull/64) |

Other launcher reports include the QN800A ([#29](https://github.com/nthnclrk/CleanFrame/issues/29)), S90C ([#33](https://github.com/nthnclrk/CleanFrame/issues/33)), adapted AU7700 ([#34](https://github.com/nthnclrk/CleanFrame/issues/34)), TU7079 and TU6980 ([#40](https://github.com/nthnclrk/CleanFrame/issues/40)), Canadian LS03D ([#48](https://github.com/nthnclrk/CleanFrame/issues/48)) and adapted Q6F ([#61](https://github.com/nthnclrk/CleanFrame/issues/61)). These reports don't establish a reversible native setup. The CU7700 owner ([#55](https://github.com/nthnclrk/CleanFrame/issues/55)) retained physical Home after reboot but cold startup still opened Samsung Home or live TV.

**Recovery caveat.** On the S95B in [#68](https://github.com/nthnclrk/CleanFrame/issues/68) the boot backup value changed on its own after switching apps and after restore. The owner tested a modified recovery policy. This hasn't been reproduced on the reference firmware. Stop if saved values drift. Keep the existing guards and original snapshot intact.

## Native Home limits

The maintained helper stays on its reference .NET 6 target and firmware guard. A .NET 3.1 build reported by a contributor has not been checked on the reference TV. Keep generated `bin/`, `obj/`, DLLs and debug symbols private; they can contain local paths and are not reviewed source.

The reference helper requires non-empty original Home and string values. It does not restore absent keys or an initially empty Home operation. Do not substitute Samsung Home for an empty or missing original value. That case needs a reviewed getter/reset contract and a separate reversible experiment.

The [separate LS03T profile](../scripts/native-home/frame-2020/README.md) is experimental, owner-selected source for the reported 2020 firmware. It does not extend the reference allowlist. Its reviewed absent-default contract, source preparation and host policy checks do not establish that the repackaged templates have been deployed. Packaging, model preflight, signing and transport remain owner-supplied.

The reference helper is not Home-only. It accepts an original autostart value of `0` or `1`, requires a current matching snapshot, then enables autostart during apply and handles startup recovery settings. A normal settings change can make a prior query snapshot stale. Do not use that command for a Home-only experiment or treat a changed autostart value as proof of device compatibility.

Apply and restore use the same SDB execution transport. There is no independently verified recovery path if that transport stops working. Query/inspect also upload temporary files. Follow the [staged setup guide](agent-tv-setup-guide.md) under a separate device task, preserve the exact original values, and stop when transport, firmware, runtime, app identity or recovery differs. Keep DUIDs and recovery records private.
