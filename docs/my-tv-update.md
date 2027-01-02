# Updating CleanFrame on Zach's TV

This is the owner runbook for this fork. It records what worked on 1 January 2027, when fb061b7 was first installed. Keep addresses, device IDs, serial numbers and passwords out of this file: the repo is on GitHub.

## Current setup

| Item | Value |
| --- | --- |
| Target TV | 55-inch 2022 Frame, QN55LS03BAFXZA, Tizen 6.5, ARMv7, firmware T-PTMAKUC-1722.1 as reported by the owner |
| Other TV | QN55LS03FAFXZA. Not a target. Leave it alone unless Zach names it |
| Working copy on the Mac | `~/Devs/playgrounds/CleanFrame`, branch `zach/us-frame-defaults` |
| Samsung tools | Tizen Studio 6.1 in `~/tizen-studio`; SDB 4.2.36 connects to this TV |
| App identity | Package `orNehKYV3E`, app `orNehKYV3E.CleanFrame` |
| Signing profile | `CleanFrameTV`, selected in `.local/signing.json` (ignored) |
| TV address | `.local/device.json` (ignored) |
| Author certificate | `SamsungCertificateBackup/author.p12` in the working copy (ignored) |
| Certificate expiry | Author 28 December 2027; distributor 2 January 2028 |

Zach confirmed on screen: Horizon on plain dark, remote navigation, app launches and Art Mode. All nine default app IDs matched this TV's installed list. The Home button and startup were not changed.

## Rules

- Never change `package_id` or `app_id`, and never create a new author certificate for an update. Either one stops the update from replacing the installed app.
- Never move or delete `SamsungCertificateBackup/`. Signing reads the certificate from there. Never run `git clean -x` in the working copy: it would delete that folder and `.local/`.
- Leave the source identity in `app/config.xml` alone. Packaging applies the one in `.local/signing.json`.
- Do not use the older `CleanFrame` profile. Its distributor certificate has the wrong device ID.
- Do not uninstall CleanFrame to fix an update. Uninstalling can erase the saved layout and apps. Ask Zach first.
- Ask before the first TV connection of a task, and announce every install and launch. They interrupt viewing.
- Do not run anything in `scripts/native-home/`. Home button and startup changes need a separate request.
- Installing Samsung tools, entering passwords and signing in to Samsung are separate steps. Zach does the sign-in and password entry.

## Where to make a change

| Change | Where |
| --- | --- |
| Apps, order, layout, background, fonts | On the TV: Settings. No new build needed |
| Lineup for a fresh install | `DEFAULT_HOME` in `app/main.js` |
| A new bundled app | `PRIMARY_APPS` in `app/main.js`, `IDS` in `app/device.js`, its SVG, `metrics.js`, the icon source record and the icon list in `scripts/check.py` |
| Layout and background for a fresh install | `clean()` in `app/main.js` |

**Defaults only apply to a fresh install.** An update keeps the choices saved on the TV, so changing `DEFAULT_HOME` will not change what Zach sees. Change those in Settings on the TV, or write a deliberate migration.

Take app IDs from the TV's installed list: `~/tizen-studio/tools/sdb -s TV_ADDRESS:26101 shell 0 applist`. Match the exact ID, because similar entries exist, such as services, `-dummy` packages and several for YouTube.

## Update steps

1. **Edit and test.** Work on a branch. Run `pnpm check`, then `CLEANFRAME_PUBLIC_FONTS=1 pnpm check:browser` for interface changes. Show Zach a screenshot of visual changes.
2. **Set the version.** When raising it, change `app/config.xml` and `package.json` together. `pnpm check` fails if they differ.
3. **Sync the Mac.** Commit and push, then run `git pull --ff-only` in the working copy. Build from a clean tree.
4. **Build and sign on the Mac.** Run `python3 scripts/package.py`. It must exit 0. An old `dist/CleanFrame.wgt` survives a failed build, so check the exit status before installing.
5. **Connect.** Turn the TV fully on, not in Art Mode. Run `python3 scripts/tv.py info`, which shows the Tizen version but not the model. Then run `~/tizen-studio/tools/sdb devices` and continue only if it shows the LS03B.
6. **Install, then open.** Run `python3 scripts/tv.py install`, which must report `install completed`. Then run `python3 scripts/tv.py launch`.
7. **Confirm on screen.** A successful launch message does not prove the app is visible. Ask Zach to check navigation, two or three apps, Art Mode and that saved choices survived.

Only the first install has been done so far. Record here whether the first in-place update kept the saved choices.

## If the TV will not connect

Check these in order. Repeating the same attempt does not help.

1. **Same network.** The Mac has Ethernet (`en0`) and Wi-Fi (`en1`) on different networks. Keep the TV on the Ethernet network, which works. When the Mac reached for the saved address over the Wi-Fi network, the router rejected the traffic, which looked like the TV refusing.
2. **Right TV address.** It can change after a restart. Open `http://TV_ADDRESS:8001/api/v2/`: it should name the LS03B. If 8001 is refused too, suspect the network or the address before Developer Mode.
3. **Valid address file.** `.local/device.json` must be `{"host": "TV_ADDRESS"}`, quotes included.
4. **Developer Mode.** On the TV: Apps → App Settings → 1 2 3 4 5. It must be On, with the Mac's Ethernet address (`ipconfig getifaddr en0`) as Host PC IP.
5. **Full power cut.** If 8001 answers but 26101 is refused, unplug the TV or its One Connect box for 30 seconds. The remote's power button is not enough.
6. **Stale connection server.** Run `~/tizen-studio/tools/sdb kill-server` once, then retry once.

To find a changed address, use the TV's network settings or its own service announcements. Do not scan the network. On 8001, `developerIP` must be the Mac's address on the network it shares with the TV.

## If the install is refused

- **Device ID mismatch.** Packaging succeeds even with the wrong device ID, so check after making or renewing a distributor certificate. Compare `~/tizen-studio/tools/sdb shell 0 getduid` with the device ID in the distributor certificate. Report only match or no match. If they differ, Zach makes a new distributor certificate in Certificate Manager and **reuses the existing author certificate**.
- **Author mismatch.** The package was signed with a different author certificate. Go back to the original. Do not uninstall the app.
- **Expired certificate.** Renew before the dates above. Confirm Samsung's current renewal steps first, and keep the original author certificate. Ask Zach before replacing an expired author certificate, because the TV may then refuse updates.
