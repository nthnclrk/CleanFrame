# Optional icon library

CleanFrame includes a curated collection of monochrome,
general-purpose device icons from Tabler Icons, licensed under MIT.

The existing built-in CleanFrame marks are also available
in the Names & icons picker.

To regenerate the additional icons during development:

    npm install --prefix .local/icon-packages --no-save --package-lock=false --ignore-scripts @tabler/icons@3.48.0
    node scripts/build-custom-icons.mjs

The generated SVGs, catalogue and license notice are bundled
with the widget. No additional downloads or network access
are required at runtime.

See SOURCES.json for provenance and TABLER-LICENSE.txt for
the license.
