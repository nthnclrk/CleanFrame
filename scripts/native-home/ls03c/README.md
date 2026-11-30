# LS03C (2023 The Frame) native Home helper

Status: **built, not yet run on the TV.** The reference helper in [`../Control.cs`](../Control.cs)
is guarded to a different model and firmware and is not edited. This folder holds a
separate helper for model `GQ32LS03CBUXZG` on firmware `T-KSU2ECDEUC-0090-2230.0`
(the string the read-only probe reported). It contains no device identifiers.

## Workflow

Every step that talks to the TV needs `--authorised`, because even a query stages
files. Apply also needs `--confirm-apply`.

```sh
python3 scripts/native-home/ls03c/prepare.py     # offline: generate source from .local/signing.json
docker run --rm --platform linux/amd64 -v "$PWD/.local/native-home-ls03c:/work" -w /work \
  mcr.microsoft.com/dotnet/sdk:6.0 dotnet build src/CleanFrameLS03CControl.csproj -c Release -o out
python3 scripts/native-home/ls03c/run.py query   --authorised   # read live values, write nothing
python3 scripts/native-home/ls03c/run.py capture --authorised   # save the original baseline once
# back up .local/native-home-ls03c/original.json outside the repository
python3 scripts/native-home/ls03c/run.py apply   --authorised --confirm-apply
python3 scripts/native-home/ls03c/run.py query   --authorised
python3 scripts/native-home/ls03c/run.py restore --authorised   # exact-value rollback
```

If apply reports `Setting changed since snapshot: <key>`, it refused **before writing
anything**, so the TV is unchanged (confirm with `query`). The baseline is stale because
the TV itself rewrote a value, which `db/appfw/booting_appid_backup` does when the last
launched app changes. Review the `query` output, then replace the baseline and apply in
the same session:

```sh
python3 scripts/native-home/ls03c/run.py capture --authorised --replace-baseline
python3 scripts/native-home/ls03c/run.py apply   --authorised --confirm-apply
```

`--replace-baseline` archives the old file as `original-<time>.superseded.json` and never
deletes it. It refuses to save a baseline when the live state already looks applied
(app assigned to Home, or autostart on), so it cannot overwrite the true original.

The helper refuses to run on another model or firmware, as root, or with a baseline
from other firmware. `capture` never overwrites an existing baseline and refuses an
absent Home getter. Apply restores the baseline itself if a write or readback fails.

Apply sets the Home operation, `db/appfw/home_appid` and Home autostart to `1`.
It does not write `startup_appid`, `booting_appid_backup` or `first_screen/type`;
restore still rewrites them to the baseline values.

## Why a probe comes first

The reference helper depends on facts that differ between Frame generations:
the native operation library, the `db/appfw/*` and `db/first_screen/type` keys, a
.NET runtime for the SDK user, and an execution route that is not blocked.
Other TVs differed (see [`../../../docs/compatibility.md`](../../../docs/compatibility.md)):
the 2020 LS03T lacked the `home_appid` keys, and an LS03F blocked the helper route.
The probe records which case applies to this TV before any code is adapted.

## What the probe does

[`probe.sh`](probe.sh) is a read-only script. It prints:

- user id and architecture (the helper needs the 32-bit SDK user, UID 901);
- `Version=` and `Model=` from `/etc/prd_info.ini`, and the Tizen release;
- the installed .NET runtime directories;
- the five native libraries the reference helper imports (present or `MISSING`);
- the current values of the Home/startup keys, read with `vconftool get`;
- whether your launcher's package directory exists.

[`probe.py`](probe.py) stages that script and runs it once as the SDK user through
the same reviewed transport as [`../run.py`](../run.py). It reads the host from
`.local/device.json` and the package ID and SDK path from `.local/signing.json`.
It checks that the TV reports model `GQ32LS03CBUXZG` before staging anything.
Staging writes a temporary script on the TV, so this is a device operation.

## Running it

Offline, no TV contact:

```sh
python3 scripts/native-home/ls03c/probe.py --dry-run
```

Only after the owner explicitly authorises the read-only device query, and with the
TV on and Developer Mode enabled:

```sh
python3 scripts/native-home/ls03c/probe.py --authorised
```

Output is written to `.local/native-home-ls03c/` (ignored by git). Keep it private
and do not paste it into an issue: it contains firmware and local path details.

## If the transport fails

A failure such as `fatal: failed to open sync channel: connection fails` comes from
`sdb push`, before the probe script has run. It says nothing about the TV model or
native Home. Work through these in order, changing nothing on the TV:

1. Wake the TV fully. Art Mode, standby or a recent sleep can leave the developer
   port refusing file transfer (see the 2019 report in
   [`../../../docs/agent-tv-setup-guide.md`](../../../docs/agent-tv-setup-guide.md)).
2. Check Apps → Developer Mode still shows the Mac's current local IP. A changed
   DHCP address on either side breaks the connection.
3. Run the connection-only check. It connects and reads `capability`, and stages
   nothing:

   ```sh
   python3 scripts/native-home/ls03c/probe.py --authorised --connection-only
   ```

4. If the TV still refuses, power-cycle it at the mains for ten seconds and retry.
   Do not interrupt a firmware update.
5. If `capability` works but staging a file stays refused, this route cannot carry
   a helper to this TV. Stop. Stay on the web launcher; it still installs and
   launches normally with `npm run tv:install` and `npm run tv:launch`.

The script calls SDB by the full path from `sdk_path` in `.local/signing.json`, so
you do not need to add the Tizen tools folder to `PATH` for `probe.py`. That
`export PATH=...` is only needed to type `sdb` yourself in a terminal. It lasts for
that terminal session only; add the line to `~/.zshrc` to keep it.

## Reading the result

| Finding | Meaning |
| --- | --- |
| Transport fails, or output is incomplete | The execution route is blocked. Stop. Stay on the web launcher and open it from the Apps row. |
| UID is not 901, or architecture is not 32-bit ARM | Stop. The helper's assumptions do not hold. |
| A native library shows `MISSING` | The reference API contract does not apply. Needs separate API research. |
| No .NET runtime listed | A managed helper cannot run. Needs a different approach. |
| `db/appfw/home_appid` or `startup_appid` unreadable | Do not create the keys. Review the LS03T-style profile instead. |
| All present and readable | Review the exact firmware string and values with the owner, then adapt a helper. |

## After a compatible probe

An adapted helper would need, at minimum:

1. exact model and firmware guards for this TV, with no wildcard match;
2. the owner's package and application ID, read from the private signing config;
3. an original-state baseline captured once, saved privately with an off-repo copy,
   and never overwritten with the applied state;
4. readback after every write and an exact-value restore;
5. owner approval of the exact apply and restore commands before any write.

Native apply changes the Home operation, `home_appid` and Home autostart together.
Run restore before you uninstall CleanFrame or change its identity.
