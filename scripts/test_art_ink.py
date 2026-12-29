"""Run with python3 scripts/test_art_ink.py in the Pillow development environment."""
import json
from pathlib import Path
import unittest
from PIL import Image
from art_ink import luminance, poster_ink


class ClockInk(unittest.TestCase):
    def test_extremes(self):
        for bg in (0, 255):
            choice = poster_ink(Image.new('RGB', (160, 90), (bg, bg, bg)))
            ink = luminance(bytes.fromhex(choice['ink'][1:]))
            field = luminance([bg * (1 - choice['opacity']) + choice['shade'] * choice['opacity']] * 3)
            self.assertGreaterEqual((max(ink, field) + .05) / (min(ink, field) + .05), 3)

    def test_registered_crops(self):
        root = Path(__file__).resolve().parents[1] / 'app/assets/wallpapers'
        catalog = (root / 'catalog.js').read_text()
        works = json.loads(catalog[catalog.index('['):catalog.rindex(']') + 1])
        for work in works:
            if 'met' in work:
                with self.subTest(work=work['id']), Image.open(root / (work['id'] + '.jpg')) as im:
                    self.assertEqual(poster_ink(im), work['met']['palette'])


if __name__ == '__main__':
    unittest.main()
