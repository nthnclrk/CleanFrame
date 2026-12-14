"""Prepare supplied originals in ignored staging; never replace app assets automatically.

The original nine photos retain their macOS sips recipe. The remaining photos
use Pillow (development dependency only); see docs/assets.md.
"""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '.local/materials/wallpapers'
# Older source files retain their original names and rendering recipes.
ORIGINAL_NAMES = {
    'misty': 'ganapathy-kumar-n4VMQZIkgDg-unsplash.jpg',
    'cove': 'joshua-wordel-1L_5PT7EKzU-unsplash.jpg',
    'forest': 'dejan-zakic-rr2EF3J5F2Y-unsplash.jpg',
    'valley': 'aniket-deole-M6XC789HLe8-unsplash.jpg',
    'night': 'mohammad-alizade-4wzRuAb-KWs-unsplash.jpg',
    'peaks': 'john-rodenn-castillo-rQqWOHZ96OM-unsplash.jpg',
    'bridge': 'justin-wolff-pbp_Ww2cewA-unsplash.jpg',
    'ridge': 'cristina-gottardi-wndpWTiDuT0-unsplash.jpg',
    'golden': 'big-sur-golden-hour.jpg',
    'summit': 'rudra-gupta-PuTSzJJ-qyU-unsplash.jpg',
    'goldcoast': 'city-of-gold-coast-YiaGblobOGI-unsplash.jpg',
    'sydney': 'caleb-JmuyB_LibRo-unsplash.jpg',
    'amber': 'chris-barbalis-vazZtmYFgFY-unsplash.jpg',
    'mint': 'magicpattern-87PP9Zd7MNo-unsplash.jpg',
    'alpine': 'cristina-gottardi-CSpjU6hYo_0-unsplash.jpg',
}
SIPS_IDS = {'misty', 'cove', 'forest', 'valley', 'night', 'peaks', 'bridge', 'ridge', 'golden'}
SOURCES = json.loads((ROOT / 'app/assets/wallpapers/SOURCES.json').read_text())
PHOTOS = {w['id']: w for w in SOURCES if w['source'].startswith('https://unsplash.com/photos/')}


def file_hash(path):
    return sha256(path.read_bytes()).hexdigest()


def prepare_legacy(path, id):
    # Keep the reviewed nine-photo recipe unchanged, including aspect ratio.
    for tag, width, quality in [('', 1920, 87), ('-thumb', 512, 80)]:
        subprocess.run([
            'sips', '-Z', str(width), '-s', 'format', 'jpeg',
            '-s', 'formatOptions', str(quality), str(path),
            '--out', str(OUTPUT / (id + tag + '.jpg')),
        ], check=True, capture_output=True)


def prepare_cover(path, id, Image, ImageOps):
    with Image.open(path) as original:
        original.load()
        profile = original.info.get('icc_profile')
        image = ImageOps.exif_transpose(original).convert('RGB')
    if id not in ORIGINAL_NAMES and profile:
        # Convert wide-gamut sources before producing untagged sRGB for TV.
        from PIL import ImageCms
        image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(BytesIO(profile)),
                                          ImageCms.createProfile('sRGB'))
        profile = None
    background = ImageOps.fit(image, (1920, 1080), Image.Resampling.LANCZOS,
                              centering=(0.5, 0.5))
    thumbnail = background.resize((512, 288), Image.Resampling.LANCZOS)
    for tag, image, quality, subsampling in [
        ('', background, 90, 0), ('-thumb', thumbnail, 85, 2),
    ]:
        image.save(OUTPUT / (id + tag + '.jpg'), 'JPEG', quality=quality,
                   subsampling=subsampling, optimize=True, progressive=False,
                   icc_profile=profile)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path,
                        help='Folder containing the selected original Unsplash filenames')
    parser.add_argument('--ids', help='Comma-separated wallpaper IDs; default: all photographs')
    args = parser.parse_args()
    requested = None if args.ids is None else {id.strip() for id in args.ids.split(',')}
    if requested is not None and not requested.issubset(PHOTOS):
        parser.error('--ids must contain these IDs: ' + ', '.join(PHOTOS))
    paths = {id: args.source / ORIGINAL_NAMES.get(id, id + '.jpg') for id in PHOTOS
             if requested is None or id in requested}
    missing = [str(path) for path in paths.values() if not path.is_file()]
    if missing:
        parser.error('Missing selected originals:\n' + '\n'.join(missing))
    if SIPS_IDS.intersection(paths) and not shutil.which('sips'):
        parser.error('The original nine-photo recipe requires macOS sips.')
    Image = ImageOps = None
    if paths.keys() - SIPS_IDS:
        try:
            from PIL import Image, ImageOps
        except ImportError:
            parser.error('The remaining photos require Pillow. See docs/assets.md.')

    OUTPUT.mkdir(parents=True, exist_ok=True)
    items = []
    for id, path in paths.items():
        original_hash = file_hash(path)
        if id not in SIPS_IDS:
            prepare_cover(path, id, Image, ImageOps)
        else:
            prepare_legacy(path, id)
        if file_hash(path) != original_hash:
            raise RuntimeError('Original changed while preparing: ' + str(path))
        background, thumbnail = OUTPUT / (id + '.jpg'), OUTPUT / (id + '-thumb.jpg')
        items.append(dict(
            **PHOTOS[id],
            originalBytes=path.stat().st_size, backgroundBytes=background.stat().st_size,
            thumbnailBytes=thumbnail.stat().st_size, originalSha256=original_hash,
            backgroundSha256=file_hash(background), thumbnailSha256=file_hash(thumbnail),
        ))
        print(id, 'background', background.stat().st_size, 'thumbnail', thumbnail.stat().st_size)
    # A partial run records only its selected IDs. The bundled register stays intact.
    (OUTPUT / 'SOURCES.json').write_text(json.dumps(items, indent=2) + '\n')
    print('Generated', len(items), 'backgrounds and thumbnails in', OUTPUT)
    print('Source bytes', sum(x['originalBytes'] for x in items),
          'TV background bytes', sum(x['backgroundBytes'] for x in items))
    print('Original hashes unchanged. Review staged files before copying into app assets.')


if __name__ == '__main__':
    main()
