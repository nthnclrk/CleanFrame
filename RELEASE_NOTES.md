# CleanFrame 0.8.0

You can now put an HDMI input beside your apps. Open **Settings → Apps on Home** and choose a port under Inputs. If all nine places are full, remove one item first. To name a port, open **Settings → Samsung → Inputs**, press Right and choose Device. The default lineup stays the same.

- Pinned ports use the existing source switcher. It checks the port again before switching. A missing port gives an error. A damaged saved pin is dropped instead of launching an unrelated app.
- TV settings uses the older menu on Tizen versions below 6. Newer and unknown versions keep the existing destination.
- The [compatibility guide](https://github.com/nthnclrk/CleanFrame/blob/v0.8.0/docs/compatibility.md) separates owner observations from reference results. Native Home guards and startup settings haven't changed.
- Development now uses pnpm and sandboxed stable Chrome. See the [contribution guide](https://github.com/nthnclrk/CleanFrame/blob/v0.8.0/CONTRIBUTING.md) for checks and project scope.

The download is **unsigned, with public fonts only**. For your own TV, build from the tag using your own SDK identity and certificates. Keep your identity and author certificate for updates. Read the [setup guide](https://github.com/nthnclrk/CleanFrame/blob/v0.8.0/docs/for-agents.md) and [third-party notices](https://github.com/nthnclrk/CleanFrame/blob/v0.8.0/THIRD_PARTY_NOTICES.md). Release checks used a browser and synthetic TV APIs. No maintainer TV was accessed.

Thanks to Nathan Smith (#43) for HDMI pinning and labels, Jonathan Hess (#44 and #45) for Settings and LS03T findings, and doctor-io (#65 and #66) for independent confirmation. Thanks to the contributors of #30, #36, #38, #50, #59 and #64 for device and tooling findings, and to everyone who shared the owner reports linked in the compatibility guide.
