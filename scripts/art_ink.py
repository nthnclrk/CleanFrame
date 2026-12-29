"""Choose an ink and local scrim for the Serif clock at image preparation time."""
import colorsys
from math import cos, pi


def luminance(rgb):
    def linear(v):
        v /= 255
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return sum(w * linear(v) for w, v in zip((.2126, .7152, .0722), rgb))


def poster_ink(image):
    from PIL import ImageOps
    stage = ImageOps.fit(image.convert('RGB'), (160, 90))
    # Include the asterisk and minute grid in the clock sample.
    pixels = [stage.getpixel((x, y)) for y in range(4, 67, 2) for x in range(4, 55, 2)]
    hues = [colorsys.rgb_to_hsv(*(v / 255 for v in p)) for p in pixels]
    def score(hexcode):
        rgb = bytes.fromhex(hexcode)
        ink = luminance(rgb)
        hue = colorsys.rgb_to_hsv(*rgb)[0]
        separation = sum(s * v * (1 - cos(2 * pi * (h - hue))) for h, s, v in hues) / len(hues)
        under = 0 if ink > .20 else 255
        for opacity in (0, .12, .24, .36, .48, .60, .72, .84):
            values = sorted(luminance([v * (1-opacity) + under * opacity for v in p]) for p in pixels)
            bg = values[int(len(values) * (.90 if under == 0 else .10))]
            contrast = (ink + .05) / (bg + .05) if under == 0 else (bg + .05) / (ink + .05)
            if contrast >= 3:
                break
        preference = (.39 + .55 * separation) if hexcode == 'ff4923' else 0
        return (opacity - separation * .45 - preference, dict(ink='#' + hexcode, shade=under, opacity=opacity))
    return min((score(c) for c in ('ff4923', 'fff6dc', 'e0ff40', 'ffb5ea', '75efff', '162caa', '181511')), key=lambda result: result[0])[1]
