# Asset generation

The app includes all runtime JPEGs, thumbnails, registered material fields, public fonts and icons. A clone can preview the current app without the original Downloads folder or any generation step. Keep photo and icon credits and third-party licences with the assets. The private Pangram overlay is described in [development](development.md).

## Current List and Dock materials

The gallery contains 34 wallpapers, including 25 photographs and nine artworks. Each has a background, a thumbnail, a small panel backdrop and four full-stage material JPEGs. The runtime never generates blur or reads photo pixels. Generate selected materials with:

```sh
node scripts/build-materials.mjs summit,goldcoast,sydney,amber,mint,alpine
```

Omit the argument to regenerate every catalogue entry. Output goes to ignored `.local/materials/builder/`. Review it, then copy `*-panel.jpg` to `app/assets/wallpapers/` and the other four JPEGs to `app/assets/materials/`.

- `field-blur`: 28px blur, saturation .92, mirrored edge padding and highlight soft clipping.
- `field-frost`: the same registered crop with 42px blur.
- `field-clear`: 2px blur and saturation 1.06, with no baked veil.
- `study-soft`: the retained name for the reviewed Dock Soft recipe, including the lower scrim, 14px blur and compressed local variation. The original nine preserve their calibrated tint. New photos use a bounded tint selected from the dock band.

All fields use the centred 1920 x 1080 crop. The small panel backdrop comes from that same Frost field. The original five art backgrounds use sRGB JPEG at quality 90 with full chroma and 512 × 288 thumbnails at quality 85. The crops exclude the outer edges of the scans. Red Fuji reserves extra clock space for the inscription. Their originals remain unchanged.

`app/assets/wallpapers/catalog.js` stores names and surface parameters; `app/assets/adaptive-ink.js` stores offline colour choices. New photographs need a rendered review of their List, Dock, Horizon, clock, controls and all three materials before their metadata is accepted. An average image colour alone does not establish readable text.

## Icon metrics

`node scripts/build-icon-metrics.mjs` measures the SVGs in an aspect-preserved 240px viewport, matching the CSS mask renderer. Output is ignored `.local/materials/metrics.js`; review before copying it into `app/assets/icons/metrics.js`. The TV reads these bounds and does not scan icon pixels.

## New or replacement photographs

Full-size original photographs are local inputs and are not required for glass regeneration: the bundled 1920px JPEGs are the rendering inputs. To recreate JPEGs/thumbnails from the original supplied filenames on a Mac:

```sh
python3 scripts/prepare-wallpapers.py /path/to/originals --ids summit,goldcoast,sydney,amber,mint,alpine
```

The generator reads the Unsplash entries in `SOURCES.json` and writes to `.local/materials/wallpapers/`. The first nine photographs keep their macOS `sips` recipe. The next six retain their embedded colour profiles. The original filenames for these 15 are listed in `ORIGINAL_NAMES` in the script.

The ten latest photographs use the wallpaper ID as the filename, for example `tidal.jpg`. Use the full-resolution JPEGs from the [photo pages](asset-sources.md). Pillow with LittleCMS converts tagged originals to sRGB before the centred 16:9 crop. The generator writes 1920 × 1080 backgrounds and 512 × 288 thumbnails. Pillow is only needed for development.

```sh
python3 scripts/prepare-wallpapers.py /path/to/originals --ids tidal,meadow,dunes,falls,salt,winter,haze,birches,crossing,aurora
```

For another photo, add its source/credit to `SOURCES.json`, prepare its background and thumbnail, add the gallery entry in `catalog.js`, generate the four registered materials and panel backdrop, then measure and review its foreground metadata. Keep the crop identical across all assets. Run source and browser checks before packaging.

Source pages and licence observations are recorded in [asset sources](asset-sources.md).

## Serif preview clock

`scripts/art_ink.py` uses Pillow to sample the upper left of the centred 16:9 crop. It compares seven inks and the amount of light or dark shading needed for the large numerals. The scoring favours vermilion and separation from the artwork's hues. The 3:1 target uses a percentile of the sampled region, so inspect fine details such as the minute dots on busy images.

The museum server saves the result with the downloaded work. For the four bundled fallbacks the same values are stored in `catalog.js` under `met.palette`. Recompute those with `poster_ink(Image.open(path))` if replacing a crop. The browser only applies the saved colour and gradient.
