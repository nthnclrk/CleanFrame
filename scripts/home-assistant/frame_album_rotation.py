import json
import math
import os
from PIL import Image
from pathlib import Path
import re
import sys
import tempfile


ROOT = Path(os.environ.get('FRAME_ALBUM_ROOT', '/media/frame-album'))
RENDER_STYLE = 'black-v1'
PHOTO = re.compile(r'[a-f0-9]{64}\.jpg')
CONTENT = re.compile(r'MY_[A-Z0-9_-]+')


def load(path, default):
    return json.loads(path.read_text()) if path.exists() else default


def save(path, value):
    with tempfile.NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as target:
        json.dump(value, target)
        pending = Path(target.name)
    pending.replace(path)


def prepare_slide(unit):
    name = unit['name']
    pair = unit.get('pair')
    if not PHOTO.fullmatch(name):
        raise ValueError('Slide filename is invalid.')
    rendered = ROOT / ('rendered-' + RENDER_STYLE)
    rendered.mkdir(mode=0o700, exist_ok=True)
    output = rendered / name
    if output.is_file():
        return output
    if pair is not None and len(pair) != 2:
        raise ValueError('A portrait slide must contain two photos.')
    canvas = Image.new('RGB', (3840, 2160), '#000000')
    if pair is None:
        # Existing exports have padding baked in. Recover only the photo region
        # from its original dimensions; never replace matching pixels in a photo.
        size = load(ROOT / 'sizes.json', {}).get(name)
        with Image.open(ROOT / name) as original:
            if original.size != (3840, 2160):
                raise ValueError('A normalized slide must be 3840 by 2160.')
            if size:
                width, height = size
                if width <= 0 or height <= 0:
                    raise ValueError('Source dimensions must be positive.')
                scale = min(3840 / width, 2160 / height)
                w, h = (math.floor(value * scale + .5) for value in size)
                left = math.floor((3840 - w) / 2 + .5)
                top = 2160 - math.floor((2160 - h) / 2 + .5) - h
                photo = original.crop((left, top, left + w, top + h)).convert('RGB')
                canvas.paste(photo, (left, top))
            else:
                # New exports already have black padding from Canvas.swift.
                canvas.paste(original.convert('RGB'), (0, 0))
    for index, member in enumerate(pair or []):
        if not PHOTO.fullmatch(member['image']):
            raise ValueError('Portrait filename is invalid.')
        left, top, right, bottom = member['crop']
        if not (0 <= left < right <= 3840 and 0 <= top < bottom <= 2160):
            raise ValueError('Portrait crop is outside the source image.')
        with Image.open(ROOT / member['image']) as original:
            photo = original.crop((left, top, right, bottom)).convert('RGB')
        photo.thumbnail((1824, 2064), Image.Resampling.LANCZOS)
        x = (960 + 1920 * index) - photo.width // 2
        canvas.paste(photo, (x, (2160 - photo.height) // 2))
    with tempfile.NamedTemporaryFile(dir=rendered, suffix='.jpg', delete=False) as pending:
        canvas.save(pending, format='JPEG', quality=88, subsampling=0)
        name = Path(pending.name)
    name.replace(output)
    return output


def main(args):
    units = load(ROOT / 'layout.json', [])
    album = [unit['name'] for unit in units]
    if any(not isinstance(name, str) or not PHOTO.fullmatch(name) for name in album):
        raise ValueError('The album index contains an invalid filename.')
    state_path = ROOT / 'rotation.json'
    state = load(state_path, {'last': None, 'uploads': {}})
    if state.get('render_style') != RENDER_STYLE:
        # Old TV content IDs still reference tan slides. Keep the rotation
        # position, but re-upload each slide once with the new rendering.
        state['uploads'] = {}
        state['render_style'] = RENDER_STYLE
    action, *values = args
    if action == 'pick':
        if not album:
            print('{}')
            return
        start = (album.index(state['last']) + 1) % len(album) if state['last'] in album else 0
        name = album[start]
        path = prepare_slide(units[start])
        if not path.is_file():
            raise ValueError('The selected album slide is missing.')
        print(json.dumps({'name': name, 'path': str(path), 'content_id': state['uploads'].get(name, '')}))
        return

    name, *rest = values
    if name not in album:
        raise ValueError('The photo is outside the album index.')
    if action == 'record' and len(rest) == 1 and CONTENT.fullmatch(rest[0]):
        state['uploads'][name] = rest[0]
    elif action == 'advance' and not rest and name in state['uploads']:
        state['last'] = name
    else:
        raise ValueError('Invalid rotation operation.')
    save(state_path, state)


if __name__ == '__main__':
    main(sys.argv[1:])
