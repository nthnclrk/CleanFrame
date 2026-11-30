import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

from PIL import Image

spec = importlib.util.spec_from_file_location('rotation', Path(__file__).with_name('frame_album_rotation.py'))
rotation = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rotation)


class RenderingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        rotation.ROOT = Path(self.temp.name)
        self.name = 'a' * 64 + '.jpg'

    def test_single_replaces_padding_and_preserves_photo(self):
        image = Image.new('RGB', (3840, 2160), '#e7e0d4')
        image.paste((100, 40, 20), (300, 0, 3540, 2160))
        image.save(rotation.ROOT / self.name, quality=100)
        (rotation.ROOT / 'sizes.json').write_text(json.dumps({self.name: [3, 2]}))
        output = rotation.prepare_slide({'name': self.name})
        with Image.open(output) as result:
            self.assertEqual(result.getpixel((0, 100)), (0, 0, 0))
            self.assertLess(max(abs(a-b) for a, b in zip(result.getpixel((1920, 100)), (100, 40, 20))), 4)
        self.assertEqual(output.parent.name, 'rendered-black-v1')

    def test_pair_has_black_border_and_gutter(self):
        Image.new('RGB', (3840, 2160), 'white').save(rotation.ROOT / self.name)
        unit = {'name': 'b' * 64 + '.jpg', 'pair': [
            {'image': self.name, 'crop': [1000, 0, 2000, 2160]},
            {'image': self.name, 'crop': [1000, 0, 2000, 2160]},
        ]}
        with Image.open(rotation.prepare_slide(unit)) as result:
            self.assertEqual(result.getpixel((0, 0)), (0, 0, 0))
            self.assertEqual(result.getpixel((1920, 1080)), (0, 0, 0))
            self.assertEqual(result.getpixel((960, 1080)), (255, 255, 255))

    def test_cache_migration_preserves_position_and_new_uploads(self):
        Image.new('RGB', (3840, 2160), 'black').save(rotation.ROOT / self.name)
        (rotation.ROOT / 'layout.json').write_text(json.dumps([{'name': self.name}]))
        state_path = rotation.ROOT / 'rotation.json'
        state_path.write_text(json.dumps({'last': self.name, 'uploads': {self.name: 'MY_OLD'}}))
        result = io.StringIO()
        with contextlib.redirect_stdout(result):
            rotation.main(['pick'])
        self.assertEqual(json.loads(result.getvalue())['content_id'], '')
        rotation.main(['record', self.name, 'MY_NEW'])
        state = json.loads(state_path.read_text())
        self.assertEqual(state['last'], self.name)
        self.assertEqual(state['uploads'], {self.name: 'MY_NEW'})
        self.assertEqual(state['render_style'], 'black-v1')
        result = io.StringIO()
        with contextlib.redirect_stdout(result):
            rotation.main(['pick'])
        self.assertEqual(json.loads(result.getvalue())['content_id'], 'MY_NEW')


if __name__ == '__main__':
    unittest.main()
