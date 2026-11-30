# Frame scheduling and album borders

`frame_quiet_hours.yaml` is a Home Assistant package example for the SamsungTV
Smart and Art Mode integration. It fully powers off an active TV before 15:00
in Home Assistant's configured time zone, at midnight, after startup, on wakes,
and on a five-minute recovery check. At 15:00 a separate automation uses the Art
Mode switch to wake the Frame from standby and waits for Art Mode to register as
on. The startup of Art Mode may take a minute. Use the integration's real
power-off action for quiet hours.

Add `condition: time` with `after: '15:00:00'` to existing CleanFrame startup and
album rotation automations, including before any delayed or retried device
writes, so they cannot race shutdown. Preserve the existing automation IDs.

`frame_album_rotation.py` uses Pillow inside Home Assistant Core. Set
`FRAME_ALBUM_ROOT` in each shell command to the existing album directory. Keep
`layout.json`, photos and `rotation.json` there. For existing padded single-photo
exports, also copy `sizes.json`, mapping each filename to its original
`[width, height]`. This preserves the photo region while replacing only padding.
Portrait pairs use their existing crop metadata and receive a black background.

The renderer stores new slides in `rendered-black-v1/`. On the first successful
record or advance, it writes `render_style: black-v1` to the rotation state and
replaces old upload mappings while preserving the current position. Old slides
and previously uploaded artwork remain available for rollback. Uploads must
continue using `matte_id: none` so the TV does not add another border.

Compile `Canvas.swift` for the existing Mac album exporter to make future
normalized exports black as well. Do not reuse previously cached tan exports
for new sync additions. Keep photos, manifests, credentials, addresses, compiled
binaries and deployment backups outside version control.

Run the focused renderer checks with `python3 -m unittest discover -s
scripts/home-assistant -p 'test_*.py'` in an environment with Pillow installed.
