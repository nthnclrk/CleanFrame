import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { openPreview, root } from './browser.mjs';

const preview = await openPreview({ publicFonts: true });
try {
  mkdirSync(root + '.local/qa', { recursive: true });
  for (const width of [1280, 1920]) {
    const page = await preview.browser.newPage({ viewport: { width, height: width * 9 / 16 } });
    const home = preview.baseURL + '/home/';
    await page.clock.setFixedTime(new Date(2026, 0, 1, 22, 28));
    await page.goto(home);
    const original = () => page.evaluate(() => [localStorage.getItem('cleanframe.home.v1'), localStorage.getItem('cleanframe.shore.v1')]);
    await page.evaluate(() => localStorage.setItem('cleanframe.shore.v1', '{"theme":"list"}'));
    const before = await original();
    await page.goto(home + '?preview=serif', { waitUntil: 'networkidle' });
    const state = () => page.evaluate(() => window.ShoreQA.state());
    const initial = await state();
    assert.deepEqual([initial.layout, initial.font, initial.frame, initial.wall], ['horizon', 'manrope', 'off', 'popova']);
    assert.equal(await page.locator('.clock').getAttribute('aria-label'), '10:28 PM');
    assert.equal(await page.locator('.minute-grid circle').count(), 60);
    assert.equal(await page.locator('.minute-grid circle[opacity="1"]').count(), 28);
    const shortcuts = ['YouTube', 'Netflix', 'Disney+', 'Prime Video', 'Plex', 'Spotify', 'Apple TV'];
    const names = () => page.locator('.horizon-app').evaluateAll(els => els.map(el => el.getAttribute('aria-label')));
    assert.deepEqual(await names(), shortcuts);
    assert.equal((await state()).selected, 'youtube');
    await page.screenshot({ path: root + '.local/qa/serif-' + width + '.png' });
    for (const key of ['ArrowRight', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'Enter', 'ArrowLeft', 'Escape']) {
      await page.keyboard.press(key);
      assert.equal(await page.evaluate(() => window.ShoreQA.where().focusCount), 1);
    }
    assert.equal(await page.evaluate(() => window.ShoreQA.where().focusAction), 'util.settings');
    await page.reload();
    assert.equal((await state()).layout, 'dock');
    assert.deepEqual(await original(), before);
    await page.close();

    const gallery = await preview.browser.newPage({ viewport: { width, height: width * 9 / 16 } });
    await gallery.clock.install();
    let requested = 0, releaseNext;
    const nextReady = new Promise(resolve => { releaseNext = resolve; });
    await gallery.route('**/museum/next/*', async route => {
      const number = ++requested;
      if (number === 2) await nextReady;
      return route.fulfill({ json: number > 2 ? null : {
        id: 'cma-' + number, palette: { ink: '#ff4923', shade: 0, opacity: .6 },
        name: 'Study ' + number, artist: 'Test Artist', date: '1924', museum: 'Test Museum'
      } });
    });
    await gallery.route('**/museum/cma-*.jpg', route => route.fulfill({ path: root + 'app/assets/wallpapers/popova.jpg' }));
    await gallery.goto(home + '?preview=serif');
    await gallery.waitForFunction(() => document.querySelector('.work-label strong').textContent === 'Study 1');
    const advance = gallery.locator('button[aria-label="Next artwork"]');
    for (let i = 0; i < 6; i++) await advance.click();
    assert.equal(await gallery.locator('.work-label strong').textContent(), 'Study 1');
    assert.equal(await gallery.locator('.museum-photo:visible').count(), 1);
    assert.equal(requested, 2);
    assert.equal(await advance.getAttribute('aria-busy'), 'true');
    assert.equal(await advance.getAttribute('title'), 'Loading artwork…');
    assert.match(await gallery.locator('.util-focus-label').textContent(), /Loading artwork/);
    releaseNext();
    await gallery.waitForFunction(() => document.querySelector('.work-label strong').textContent === 'Study 2');
    assert.equal(await advance.getAttribute('aria-busy'), 'false');
    await advance.click();
    await gallery.clock.fastForward(16000);
    assert.equal(await gallery.locator('.work-label strong').textContent(), 'Study 2');
    assert.equal(await gallery.locator('.museum-photo:visible').count(), 1);
    assert.match(await advance.getAttribute('title'), /Retrying artwork|Loading artwork/);
    await gallery.screenshot({ path: root + '.local/qa/modern-feed-' + width + '.png' });
    await gallery.close();

    const late = await preview.browser.newPage();
    let release;
    const blocked = new Promise(resolve => { release = resolve; });
    await late.route('**/museum/next/*', async route => {
      await blocked;
      await route.fulfill({ json: { id: 'met-123', name: 'Late', artist: 'Old', date: '1924' } });
    });
    const pending = late.waitForRequest('**/museum/next/*');
    await late.goto(home + '?preview=serif');
    await pending;
    await late.evaluate(() => window.ShoreQA.look({ bg: 'dark' }));
    await late.waitForFunction(() => window.ShoreQA.ready() && window.ShoreQA.state().bg === 'dark');
    release();
    await late.waitForLoadState('networkidle');
    assert.equal(await late.locator('.museum-photo:visible').count(), 0);
    await late.close();
    console.log('Serif preview passed at width ' + width);
  }
  // Exercise the packaged file path without a device or a live network.
  const tv = await preview.browser.newPage();
  await tv.addInitScript(() => { window.tizen = {}; });
  await tv.clock.install({ time: new Date(2026, 0, 1, 12) });
  await tv.clock.pauseAt(new Date(2026, 0, 1, 12, 0, 2));
  let offline = false, number = 0;
  await tv.route(/^https:/, route => {
    const url = route.request().url();
    const headers = { 'access-control-allow-origin': '*' };
    if (offline) return route.abort();
    if (url.startsWith('https://images.metmuseum.org/')) {
      const file = url.endsWith('1.jpg') ? 'popova' : 'benn';
      return route.fulfill({ path: root + 'app/assets/wallpapers/' + file + '.jpg' });
    }
    if (!url.includes('/objects/')) return route.fulfill({ headers, json: { objectIDs: [900 + number] } });
    number++;
    return route.fulfill({ headers, json: {
      objectID: number, title: 'Study ' + number, classification: 'Paintings', artistDisplayName: 'Test',
      objectBeginDate: 1920, isPublicDomain: true, primaryImage: 'https://images.metmuseum.org/' + number + '.jpg'
    } });
  });
  await tv.goto(pathToFileURL(root + 'app/index.html').href, { waitUntil: 'networkidle' });
  await tv.clock.runFor(500);
  const current = () => tv.locator('.museum-photo:visible').getAttribute('src');
  assert.equal(number, 2);
  assert.match(await current(), /1\.jpg$/);
  offline = true;
  await tv.clock.fastForward(300000);
  assert.match(await current(), /2\.jpg$/);
  await tv.waitForTimeout(500);
  await tv.clock.fastForward(300000);
  await tv.waitForTimeout(500);
  assert.match(await current(), /2\.jpg$/);
  offline = false;
  await tv.clock.fastForward(16000);
  await tv.waitForFunction(() => document.querySelector('.work-label').textContent.includes('Study 3'), null, { polling: 100, timeout: 5000 });
  assert.match(await current(), /3\.jpg$/);
  for (const minutes of [1, 2, 3]) {
    await tv.evaluate(minutes => {
      const key = 'cleanframe.preview.serif.v1';
      const saved = JSON.parse(localStorage.getItem(key));
      saved.mode = 'met' + minutes;
      saved.look.brightness = '25';
      saved.look.idle = '20';
      localStorage.setItem(key, JSON.stringify(saved));
      localStorage.removeItem(key + '.due');
    }, minutes);
    await tv.reload({ waitUntil: 'networkidle' });
    await tv.clock.runFor(500);
    const before = await current();
    assert.equal(await tv.evaluate(() => ShoreQA.state().brightness), '25');
    await tv.clock.fastForward(21000);
    await tv.clock.runFor(900);
    assert.equal(await tv.locator('#scene').evaluate(el => el.classList.contains('is-resting')), true);
    assert.equal(await tv.locator('.work-label').evaluate(el => getComputedStyle(el).color), 'rgb(89, 89, 89)');
    assert.equal(await tv.locator('.bg>.scrim').evaluate(el => getComputedStyle(el).opacity), '0');
    assert.equal(await tv.locator('#home').evaluate(el => getComputedStyle(el).zIndex), '11');
    await tv.clock.fastForward(minutes * 60000 - 22400);
    assert.equal(await current(), before);
    await tv.clock.fastForward(1000);
    assert.notEqual(await current(), before);
  }
  console.log('1, 2 and 3 minute rotations and readable 25% idle passed');
  await tv.close();
  console.log('Packaged museum preload, outage and retry passed');
  // A third collection can render through the packaged path, retaining history and filters.
  const chicago = await preview.browser.newPage();
  await chicago.addInitScript(() => {
    window.tizen = {};
    localStorage.setItem('cleanframe.preview.serif.v1.recentArt', JSON.stringify(['aic-1']));
  });
  await chicago.route(/^https:/, route => {
    const url = route.request().url();
    if (url.startsWith('https://www.artic.edu/iiif/2/')) {
      return route.fulfill({ path: root + 'app/assets/wallpapers/popova.jpg' });
    }
    const headers = { 'access-control-allow-origin': '*' };
    if (!url.startsWith('https://api.artic.edu/')) return route.fulfill({ headers, json: { data: [], objectIDs: [] } });
    const work = { title: 'Colour construction', artist_title: 'Test Artist', date_start: 1922,
      date_display: '1922', artwork_type_title: 'Painting', image_id: 'test-image', is_public_domain: true };
    return route.fulfill({ headers, json: { data: [
      { ...work, id: 1 }, { ...work, id: 2, is_public_domain: false },
      { ...work, id: 3, title: 'Nude study' }, { ...work, id: 4 }
    ] } });
  });
  await chicago.goto(pathToFileURL(root + 'app/index.html').href, { waitUntil: 'networkidle' });
  await chicago.waitForFunction(() => document.querySelector('.work-label').textContent.includes('Art Institute of Chicago'));
  assert.match(await chicago.locator('.museum-photo:visible').getAttribute('src'), /artic.edu/);
  assert.equal(await chicago.evaluate(() => JSON.parse(localStorage.getItem('cleanframe.preview.serif.v1.recentArt')).slice(-1)[0]), 'aic-4');
  await chicago.close();
  console.log('Chicago collection, recent-history and content filters passed');

} finally {
  await preview.close();
}
