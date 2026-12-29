"""Local browser preview only. Fetch verified open-access images, never user URLs."""
from art_ink import poster_ink
import io
import json
import logging
from pathlib import Path
import random
import threading
import time
import re
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen

# Best-effort family filter, mirroring the TV. Not a guarantee: records are
# tagged inconsistently, so this only skips works whose metadata flags it.
KID_UNSAFE = re.compile(r'\b(nudes?|nudity|naked|erotica?|genitals?|phallus|phallic|sexual|nsfw|shunga'
                        r'|akt|nøgen|nøgne|last duty|letzte pflicht)\b', re.I)
# SMK (Denmark) returns many object kinds; keep the flat, printable, kid-safe ones.
SMK_TYPE = re.compile(r'painting|print|drawing|watercolou?r|gouache|poster|woodcut|lithograph|aquatint|etching', re.I)
# Wellcome is a medical library: keep clinical and anatomical material out.
WELLCOME_MED = re.compile(r'anatom|dissect|surg|skeleton|cadaver|disease|syphilis|venereal|genital|patholog'
                          r'|autops|amputat|\bmedical\b|clinical|childbirth|obstetric|viscera|\bskull\b', re.I)
# Excluded only when both an artist and a subject word appear, to avoid
# blocking unrelated abstract pieces that merely use a common word.
KID_PAIR = (re.compile(r'\botto\b', re.I), re.compile(r'\b(fashion|mode)\b', re.I))


def kid_ok(text):
    return not KID_UNSAFE.search(text) and not (KID_PAIR[0].search(text) and KID_PAIR[1].search(text))

CACHE = Path(__file__).resolve().parents[1] / '.local/museum'
MET = 'https://collectionapi.metmuseum.org/public/collection/'
CMA = 'https://openaccess-api.clevelandart.org/api/artworks/'
LOCK = threading.Lock()
LIMIT = 24 * 1024 * 1024

# Keys for keyed collections live only in ignored .local/sources.json.
try:
    KEYS = json.loads((Path(__file__).resolve().parents[1] / '.local/sources.json').read_text())
except (FileNotFoundError, ValueError):
    KEYS = {}

HARVARD_CLASS = ('Paintings', 'Prints', 'Drawings')
SMI_TYPE = re.compile(r'painting|drawing|print|watercolor|textile|poster|lithograph|woodcut', re.I)
SMI_MUSEUM = {'SAAM': 'Smithsonian American Art Museum', 'FSG': 'Smithsonian (Freer\u2013Sackler)',
              'CHNDM': 'Cooper Hewitt, Smithsonian', 'NPG': 'National Portrait Gallery'}


def fetch(url, limit=LIMIT):
    req = Request(url, headers={'User-Agent': 'CleanFrame/0.9 (local museum artwork preview)'})
    with urlopen(req, timeout=5) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError('Response too large')
        return data


def records(url):
    return json.loads(fetch(url, 8 * 1024 * 1024))



MODERN_PAINTINGS = []
MODERN_PAINTINGS_UNTIL = 0


def modern_paintings():
    global MODERN_PAINTINGS, MODERN_PAINTINGS_UNTIL
    if not MODERN_PAINTINGS or time.monotonic() >= MODERN_PAINTINGS_UNTIL:
        data = records(CMA + '?cc0=1&has_image=1&type=Painting&created_after=1700&limit=1000')
        MODERN_PAINTINGS = data.get('data') or []
        MODERN_PAINTINGS_UNTIL = time.monotonic() + 600
    return MODERN_PAINTINGS


def cleveland(seen):
    terms = ['landscape', 'still life', 'portrait', 'botanical', 'flower', 'bird', 'butterfly', 'poster', 'textile', 'stained glass', 'color lithograph', 'color woodcut', 'abstract', 'composition', 'Art Nouveau']
    query = random.choice(terms) if seen else 'landscape'
    rows = records(CMA + '?q=' + quote(query) + '&cc0=1&has_image=1&limit=100')['data']
    if query != 'abstract':
        rows += records(CMA + '?q=abstract&cc0=1&has_image=1&limit=100')['data']
    rows += modern_paintings()
    rows = list({row['id']: row for row in rows}.values())
    random.shuffle(rows)
    keywords = ('abstract', 'composition', 'cubist', 'geometric', 'color planes', 'nonobjective')
    rows.sort(key=lambda row: not any(word in (row['title'] + ' ' + (row.get('description') or '')).lower()
                                      for word in keywords))
    rows.sort(key=lambda row: row['type'] != 'Painting')
    for row in rows:
        key = 'cma-' + str(row['id'])
        if key in seen or row.get('share_license_status') != 'CC0':
            continue
        if (row.get('creation_date_earliest') or 0) < 1700 or row['type'] not in ('Drawing', 'Painting', 'Print', 'Textile', 'Poster'):
            continue
        cma_artist = (row.get('creators') or [{}])[0].get('name') or ''
        if not kid_ok(row['title'] + ' ' + (row.get('description') or '') + ' ' + (row.get('technique') or '') + ' ' + cma_artist):
            continue
        seen.add(key)
        art = row.get('images') or {}
        image = art.get('print') or art.get('web')
        if not image or not row.get('creators'):
            continue
        yield dict(id=key, museum='Cleveland Museum of Art', artist=row['creators'][0]['name'],
                   name=row['title'], date=row['creation_date'], source=row['url'], image=image['url'])


def met(seen):
    term = random.choice(['Hiroshige', 'Hokusai', 'ukiyo-e', 'Kuniyoshi', 'Kunisada', 'Utagawa', 'Japanese woodblock print', 'Japanese color woodcut', 'shin-hanga'])
    result = records(MET + 'v1.1/search?isPublicDomain=true&hasImages=true&dateBegin=1700&dateEnd=2026&q=' + quote(term))
    ids = list(result.get('objectIDs') or [])
    random.shuffle(ids)
    ids = ids[:20]
    for number in ids:
        key = 'met-' + str(number)
        if key in seen or number in (753996, 488147, 485555, 488108):
            continue
        row = records(MET + 'v1/objects/' + str(int(number)))
        if not row.get('isPublicDomain') or not row.get('primaryImage') or row['objectBeginDate'] < 1700:
            continue
        if row['classification'] not in ('Paintings', 'Drawings', 'Prints', 'Textiles', 'Designs', 'Posters') or not row.get('artistDisplayName'):
            continue
        met_tags = ' '.join(tag.get('term') or '' for tag in (row.get('tags') or []))
        if not kid_ok(' '.join([row['title'], row.get('objectName') or '', row.get('culture') or '',
                                row.get('period') or '', row.get('medium') or '',
                                row.get('artistDisplayName') or '', met_tags])):
            continue
        yield dict(id=key, museum='The Met', artist=row['artistDisplayName'], name=row['title'],
                   date=row['objectDate'], source=row['objectURL'], image=row['primaryImage'].replace(' ', '%20'))


def chicago(seen):
    term = random.choice(['modern', 'abstract', 'cubism', 'Fauvism', 'orphism', 'Delaunay', 'Kandinsky', 'Klee',
                          'landscape', 'still life', 'portrait', 'poster', 'Art Nouveau', 'color lithograph',
                          'botanical'])
    query = {'bool': {'filter': [{'term': {'is_public_domain': True}},
                                {'range': {'date_start': {'gte': 1700}}},
                                {'exists': {'field': 'image_id'}}]}}
    fields = 'id,title,artist_title,date_display,date_start,image_id,is_public_domain,artwork_type_title,style_titles'
    params = dict(limit=100, fields=fields.split(','), q=term, query=query)
    data = records('https://api.artic.edu/api/v1/artworks/search?params=' + quote(json.dumps(params)))
    rows = data.get('data') or []
    random.shuffle(rows)
    for row in rows:
        key = 'aic-' + str(row['id'])
        if key in seen or not row.get('is_public_domain') or not row.get('image_id'):
            continue
        if (row.get('date_start') or 0) < 1700 or row.get('artwork_type_title') not in ('Painting', 'Drawing', 'Print', 'Textile', 'Poster'):
            continue
        if not row.get('artist_title') or not kid_ok(' '.join([row['title'], row['artist_title'], ' '.join(row.get('style_titles') or [])])):
            continue
        yield dict(id=key, museum='Art Institute of Chicago', artist=row['artist_title'],
                   name=row['title'], date=row.get('date_display') or '',
                   source='https://www.artic.edu/artworks/' + str(row['id']),
                   image='https://www.artic.edu/iiif/2/' + quote(row['image_id'], safe='') + '/full/1686,/0/default.jpg')


def smk(seen):
    term = random.choice(['landscape', 'flower', 'still life', 'bird', 'poster', 'abstract', 'garden', 'marine', 'fruit', 'tree'])
    url = ('https://api.smk.dk/api/v1/art/search/?lang=en&rows=40&offset=0'
           '&filters=%5Bhas_image%3Atrue%5D,%5Bpublic_domain%3Atrue%5D&keys=' + quote(term))
    rows = records(url).get('items') or []
    random.shuffle(rows)
    for row in rows:
        key = 'smk-' + str(row['id'])
        iiif = row.get('image_iiif_id')
        if key in seen or not iiif:
            continue
        prod = row.get('production') or []
        artist = prod[0].get('creator') if prod else None
        if not artist:
            continue
        pdate = row.get('production_date') or []
        start = pdate[0].get('start') if pdate else None
        year = int(start[:4]) if start and start[:4].isdigit() else 0
        if year < 1700:
            continue
        names = ' '.join(filter(None, [n.get('name') for n in (row.get('object_names') or [])] + (row.get('techniques') or [])))
        if not SMK_TYPE.search(names):
            continue
        titles = row.get('titles') or []
        title = (titles[0].get('title') if titles else '') or ''
        if not kid_ok(' '.join([title, artist, names])):
            continue
        yield dict(id=key, museum='National Gallery of Denmark', artist=artist,
                   name=title, date=str(year),
                   source=row.get('frontend_url') or row.get('object_url') or '',
                   image=iiif + '/full/!1686,/0/default.jpg')


def wellcome(seen):
    term = random.choice(['botanical', 'flower', 'bird', 'butterfly', 'garden', 'landscape', 'fruit', 'tree', 'insect', 'plant', 'shell', 'fish'])
    url = ('https://api.wellcomecollection.org/catalogue/v2/works?items.locations.license=cc0,pdm'
           '&items.locations.locationType=iiif-image&pageSize=40&include=items,production,contributors,subjects'
           '&query=' + quote(term))
    rows = records(url).get('results') or []
    random.shuffle(rows)
    for row in rows:
        key = 'wel-' + str(row.get('id'))
        if key in seen:
            continue
        iiif = None
        for it in (row.get('items') or []):
            for loc in (it.get('locations') or []):
                if (loc.get('locationType') or {}).get('id') == 'iiif-image' and loc.get('url'):
                    iiif = loc['url']
                    break
            if iiif:
                break
        if not iiif:
            continue
        year = 0
        for prod in (row.get('production') or []):
            for dt in (prod.get('dates') or []):
                found = re.search(r'\d{4}', str(dt.get('label') or ''))
                if found:
                    year = int(found.group())
                    break
            if year:
                break
        if year and year < 1700:
            continue
        subs = ' '.join(s.get('label', '') for s in (row.get('subjects') or []))
        text = ' '.join([row.get('title') or '', subs])
        if not kid_ok(text) or WELLCOME_MED.search(text):
            continue
        contribs = row.get('contributors') or []
        artist = (contribs[0].get('agent', {}).get('label') if contribs else None) or 'Wellcome Collection'
        yield dict(id=key, museum='Wellcome Collection', artist=artist,
                   name=row.get('title') or '', date=str(year) if year else '',
                   source='https://wellcomecollection.org/works/' + str(row.get('id')),
                   image=re.sub(r'/info\.json$', '', iiif) + '/full/1686,/0/default.jpg')


def harvard(seen):
    key = KEYS.get('harvard')
    if not key:
        return
    cls = random.choice(HARVARD_CLASS)
    term = random.choice(['flower', 'bird', 'landscape', 'garden', 'still life', 'fruit', 'butterfly', 'tree', 'animal', 'sea', 'mountain', 'portrait'])
    url = ('https://api.harvardartmuseums.org/object?apikey=' + key + '&hasimage=1&size=45&sort=random'
           '&classification=' + quote(cls) + '&fields=id,title,dated,datebegin,people,classification,copyright,'
           'imagepermissionlevel,primaryimageurl&q=' + quote(term))
    rows = records(url).get('records') or []
    random.shuffle(rows)
    for row in rows:
        key_id = 'harv-' + str(row.get('id'))
        if key_id in seen or not row.get('primaryimageurl') or row.get('imagepermissionlevel') != 0 or row.get('copyright'):
            continue
        if row.get('classification') not in HARVARD_CLASS:
            continue
        begin = row.get('datebegin') or 0
        if begin < 1700 or begin > 1900:
            continue
        people = row.get('people') or []
        artist = people[0].get('name') if people else None
        if not artist:
            continue
        if not kid_ok(' '.join([row.get('title') or '', artist, row.get('classification') or ''])):
            continue
        yield dict(id=key_id, museum='Harvard Art Museums', artist=artist,
                   name=row.get('title') or '', date=row.get('dated') or str(begin),
                   source='https://harvardartmuseums.org/collections/object/' + str(row.get('id')),
                   image=row['primaryimageurl'])


def smithsonian(seen):
    key = KEYS.get('smithsonian')
    if not key:
        return
    unit = random.choice(list(SMI_MUSEUM))
    term = random.choice(['flower', 'bird', 'landscape', 'garden', 'still life', 'fruit', 'animal', 'butterfly', 'tree', 'pattern', 'design', 'color'])
    q = quote(term) + '%20AND%20unit_code:' + unit + '%20AND%20online_media_type:Images'
    url = 'https://api.si.edu/openaccess/api/v1.0/search?api_key=' + key + '&rows=40&q=' + q
    rows = (records(url).get('response') or {}).get('rows') or []
    random.shuffle(rows)
    for row in rows:
        key_id = 'smi-' + str(row.get('id'))
        if key_id in seen:
            continue
        content = row.get('content') or {}
        dnr = content.get('descriptiveNonRepeating') or {}
        ids = content.get('indexedStructured') or {}
        media = ((dnr.get('online_media') or {}).get('media') or [])
        m = media[0] if media else None
        if not m or not m.get('idsId') or (m.get('usage') or {}).get('access') != 'CC0':
            continue
        otype = ' '.join(ids.get('object_type') or [])
        if not SMI_TYPE.search(otype):
            continue
        names = ids.get('name') or []
        artist = names[0] if names else None
        if not artist:
            continue
        dates = ids.get('date') or []
        first = dates[0] if dates else ''
        found = re.search(r'\d{4}', str(first))
        year = int(found.group()) if found else 0
        if year and year < 1700:
            continue
        if not kid_ok(' '.join([row.get('title') or '', artist, otype])):
            continue
        yield dict(id=key_id, museum=SMI_MUSEUM.get(unit, 'Smithsonian'), artist=artist,
                   name=row.get('title') or '', date=first or (str(year) if year else ''),
                   source=dnr.get('record_link') or '',
                   image='https://ids.si.edu/ids/iiif/' + quote(str(m['idsId']), safe='') + '/full/1686,/0/default.jpg')


def prepare(item):
    from PIL import Image
    url = item.pop('image')
    if urlsplit(url).scheme != 'https' or urlsplit(url).hostname not in ('images.metmuseum.org', 'openaccess-cdn.clevelandart.org', 'www.artic.edu', 'iip.smk.dk', 'iiif.wellcomecollection.org', 'nrs.harvard.edu', 'ids.lib.harvard.edu', 'ids.si.edu'):
        return False
    with Image.open(io.BytesIO(fetch(url))) as im:
        if im.width * im.height > 50000000 or min(im.size) < 600:
            return False
        im.thumbnail((2560, 2560))
        rgb = im.convert('RGB')
    # Reject monochrome scans and muted studies before they enter the rotation.
    sample = rgb.resize((48, 48))
    pixels = sample.get_flattened_data() if hasattr(sample, 'get_flattened_data') else sample.getdata()
    chroma = [max(p) - min(p) for p in pixels]
    # A small field of intense colour can carry a geometric composition.
    if sum(c > 48 for c in chroma) < 230 and sum(c > 100 for c in chroma) < 50:
        return False
    item['palette'] = poster_ink(rgb)
    rgb.save(CACHE / (item['id'] + '.jpg'), quality=92)
    return True


def card(slot):
    with LOCK:
        CACHE.mkdir(parents=True, exist_ok=True)
        path = CACHE / 'recent.json'
        try:
            state = json.loads(path.read_text())
        except (FileNotFoundError, ValueError):
            state = {}
        if state.get('slot') == slot and (CACHE / (state['card']['id'] + '.jpg')).exists():
            if 'palette' not in state['card']:
                from PIL import Image
                with Image.open(CACHE / (state['card']['id'] + '.jpg')) as image:
                    state['card']['palette'] = poster_ink(image)
                path.write_text(json.dumps(state))
            return state['card']
        if time.monotonic() < card.retry:
            return None
        deadline = time.monotonic() + 19
        card.retry = time.monotonic() + 30
        history = state.get('history', [])
        providers = [cleveland, met, chicago, smk, wellcome, harvard, smithsonian]
        if history:
            last = history[-1].split('-')[0]
            start = {'cma': 1, 'met': 2, 'aic': 3, 'smk': 4, 'wel': 5, 'harv': 6, 'smi': 0}.get(last, 0)
            providers = providers[start:] + providers[:start]
        for provider in providers:
            try:
                for i, item in enumerate(provider(set(history))):
                    if i >= 6 or time.monotonic() > deadline:
                        break
                    try:
                        if not prepare(item):
                            continue
                    except Exception as error:
                        logging.warning('Museum image unavailable: %s', error)
                        continue
                    history = (history + [item['id']])[-200:]
                    tmp = path.with_suffix('.tmp')
                    tmp.write_text(json.dumps(dict(slot=slot, card=item, history=history)))
                    tmp.replace(path)
                    for old in CACHE.glob('*.jpg'):
                        if old.stem not in history[-5:]:
                            old.unlink(missing_ok=True)
                    card.retry = 0
                    return item
            except Exception as error:
                logging.warning('Museum provider unavailable: %s', error)
        return None


card.retry = 0
