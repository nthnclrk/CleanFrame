/* Optional TV-local Art bridge client. Sends only the bridge's own per-install key; no pixel reads or remote-key I/O.
   Its only repeated request is watch(): one long wait at a time, and only while Home is hidden. */
(function () {
  'use strict';
  var MAX = 12 * 1024 * 1024, SCREEN_W = 1920, SCREEN_H = 1080, PORT_KEY = 'cleanframe.art.port', META_KEY = 'cleanframe.art.cache.v1', LOOK_KEY = 'cleanframe.art.look.v1', PREVIEW_KEY = 'cleanframe.art.preview.v2';
  // Owner-calibrated against Art Mode on a 2024 Frame (brightness 5) by matching
  // filmed side-by-sides. Colour temperature −5..+5 blends between the two ends.
  var COOL = { brightness: 0.41, contrast: 0.86, saturate: 0.50, tint: [246, 238, 222], gamma: [1, 1.02, 1.15] };
  var WARM = { brightness: 0.41, contrast: 0.86, saturate: 0.48, tint: [250, 212, 160], gamma: [1, 1.03, 1.19] };
  var look = null, appearance = { brightness: '100', color: 'calibrated' };
  var current = null, loaded = false, readers = [], loading = false, refreshing = false, epoch = 0, saves = 0, promoted = 0, requests = [];
  // Files an unfinished save still needs (its temp file and its photo), by name; tidy keeps them.
  var copyNo = 0, busy = {};
  var urls = [], retainedURL = null, error = null, fsDir = null, db = null;
  function host() {
    var h, parts;
    try { h = localStorage.getItem('cleanframe.art.host') || '127.0.0.1'; } catch (e) { h = '127.0.0.1'; }
    if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)) return '127.0.0.1';
    parts = h.split('.').map(Number);
    if (parts.some(function (n) { return n > 255; })) return '127.0.0.1';
    return h === '127.0.0.1' || parts[0] === 10 || parts[0] === 192 && parts[1] === 168 || parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31 ? h : '127.0.0.1';
  }
  // The bridge's per-install key (cleanframe.art.key), sent on every request when set.
  function authorize(xhr) {
    var k = null;
    try { k = localStorage.getItem('cleanframe.art.key'); } catch (e) { k = null; }
    // Same rule as the bridge: 24-256 printable ASCII characters, no spaces.
    if (k && /^[\x21-\x7e]{24,256}$/.test(k)) xhr.setRequestHeader('X-CleanFrame-Key', k);
  }
  function port() {
    var p;
    try { p = localStorage.getItem(PORT_KEY) || '8643'; } catch (e) { p = '8643'; }
    return /^[0-9]{4,5}$/.test(p) && Number(p) >= 1024 && Number(p) <= 65535 ? p : '8643';
  }
  function metadata(m) {
    return m && typeof m.revision === 'string' && typeof m.contentId === 'string' && /^[a-f0-9]{64}$/.test(m.revision) && /^MY_[A-Za-z0-9_]{1,64}$/.test(m.contentId) &&
      m.imageUrl === '/art/' + m.revision + '/image.jpg' && typeof m.width === 'number' && typeof m.height === 'number' &&
      m.width % 1 === 0 && m.height % 1 === 0 && m.width > 0 && m.height > 0 && m.width <= 16384 && m.height <= 16384 && m.width * m.height <= 64000000;
  }
  function validLook(l) {
    return !!l && typeof l.colorTemperature === 'number' && l.colorTemperature % 1 === 0 && l.colorTemperature >= -5 && l.colorTemperature <= 5 &&
      (l.brightness === undefined || typeof l.brightness === 'number' && l.brightness % 1 === 0 && l.brightness >= 0 && l.brightness <= 10);
  }
  function mix(a, b, t) { return a + (b - a) * t; }
  function round(n, d) { var f = Math.pow(10, d); return Math.round(n * f) / f; }
  // Art brightness 0..10, calibrated at 2, 5 and 10 (colour temperature +3) and
  // applied relative to the brightness-5 look. Dimming scales the multiply tint so
  // dark levels keep their colour balance; brightening raises the image itself.
  var LEVELS = [
    { at: 2, dim: 0.62, lift: 1, contrast: 0.97, saturate: 0.016, mul: [1, 0.98, 0.92] },
    { at: 5, dim: 1, lift: 1, contrast: 0.86, saturate: 0, mul: [1, 1, 1] },
    { at: 10, dim: 1, lift: 1.55, contrast: 0.78, saturate: -0.064, mul: [0.95, 1, 1] }
  ];
  function level(b) {
    var lo = b <= 5 ? LEVELS[0] : LEVELS[1], hi = b <= 5 ? LEVELS[1] : LEVELS[2], t = (b - lo.at) / (hi.at - lo.at);
    return { dim: Math.max(0.3, mix(lo.dim, hi.dim, t)), lift: mix(lo.lift, hi.lift, t), contrast: Math.min(1.1, mix(lo.contrast, hi.contrast, t)),
      saturate: mix(lo.saturate, hi.saturate, t), mul: [0, 1, 2].map(function (i) { return mix(lo.mul[i], hi.mul[i], t); }) };
  }
  function lookStyle(l) {
    var t = ((validLook(l) ? l.colorTemperature : 0) + 5) / 10, lv = level(validLook(l) && l.brightness !== undefined ? l.brightness : 5);
    var tint = [0, 1, 2].map(function (i) { return Math.max(0, Math.min(255, Math.round(mix(COOL.tint[i], WARM.tint[i], t) * lv.dim * lv.mul[i]))); });
    return { filter: 'brightness(' + round(mix(COOL.brightness, WARM.brightness, t) * lv.lift, 3) + ') contrast(' + round(lv.contrast, 3) + ') saturate(' + round(mix(COOL.saturate, WARM.saturate, t) + lv.saturate, 3) + ') url(#artCurve)',
      tint: 'rgb(' + tint.join(',') + ')', veil: 'rgb(' + tint.map(function (v) { return Math.round(v * 0.72); }).join(',') + ')', gamma: [0, 1, 2].map(function (i) { return round(mix(COOL.gamma[i], WARM.gamma[i], t), 3); }) };
  }
  // Brightness is relative to the selected color profile. Original never uses a color curve or tint.
  function appearanceStyle(l, brightness, color) {
    var amount = ['25', '50', '75', '100'].indexOf(brightness) >= 0 ? Number(brightness) / 100 : 0.5;
    var st;
    if (color === 'calibrated') {
      st = lookStyle(l);
      if (amount !== 1) st.filter += ' brightness(' + amount + ')';
      return st;
    }
    return { filter: 'brightness(' + amount + ')', tint: 'rgb(255,255,255)',
      veil: 'rgb(184,184,184)', gamma: [1, 1, 1] };
  }
  function setAppearance(brightness, color) {
    if (appearance.brightness === brightness && appearance.color === color) return;
    appearance = { brightness: brightness, color: color };
    applyLook(look);
  }
  // A static filter on the background image only: no per-frame work on remote movement.
  function applyLook(l) {
    if (typeof document.getElementById !== 'function' || !document.head) return;
    var st = appearanceStyle(l, appearance.brightness, appearance.color), el = document.getElementById('artLook'), funcs = ['artCurveR', 'artCurveG', 'artCurveB'];
    if (!el) { el = document.createElement('style'); el.id = 'artLook'; document.head.appendChild(el); }
    // The frosted sheet uses the same look, a touch darker for legible text.
    // A preview is a 480x270 copy stretched to the screen: softened (and scaled past the blur's dark edge) so
    // it reads as the photo coming into focus rather than as compression blocks.
    el.textContent = '.source-art #photo,.source-art #sheetBg{filter:' + st.filter + '}' +
      '.source-art #photo.is-preview{filter:blur(10px) ' + st.filter + ';transform:scale(1.03)}.source-art #bg::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:' + st.tint + ';mix-blend-mode:multiply;pointer-events:none}' +
      '.source-art .sheet-veil{background:' + st.veil + ';mix-blend-mode:multiply}';
    funcs.forEach(function (id, i) { var f = document.getElementById(id); if (f) f.setAttribute('exponent', String(st.gamma[i])); });
  }
  function setLook(l) {
    if (!validLook(l)) return;
    var next = { colorTemperature: l.colorTemperature }, changed;
    if (l.brightness !== undefined) next.brightness = l.brightness;
    changed = JSON.stringify(next) !== JSON.stringify(look); look = next;
    if (!changed) return;
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(next)); } catch (e) { /* Memory-only. */ }
    applyLook(look);
  }
  // The small preview of a photo, saved with the revision it shows. Home puts it up (softened) only
  // once it knows that revision is the one it is about to show, so an old photo never flashes up.
  try { localStorage.removeItem('cleanframe.art.preview.v1'); } catch (e) { /* Untagged preview from older builds. */ }
  function preview(revision) {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(PREVIEW_KEY)); } catch (e) { p = null; }
    return p && p.revision === revision && /^[a-f0-9]{64}$/.test(revision || '') && typeof p.src === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{100,200000}$/.test(p.src) ? p.src : null;
  }
  try { look = JSON.parse(localStorage.getItem(LOOK_KEY)); } catch (e) { look = null; }
  if (!validLook(look)) look = null;
  applyLook(look);
  function record(m, url) { return { revision: m.revision, contentId: m.contentId, imageUrl: m.imageUrl, width: m.width, height: m.height, url: url }; }
  function objectURL(blob) {
    // Keep only the installed bundle, last-good cache and one candidate.
    urls = urls.filter(function (item) { if (item === retainedURL || current && item === current.url) return true; window.URL.revokeObjectURL(item); return false; });
    var url = window.URL.createObjectURL(blob); urls.push(url); return url;
  }
  // done(ok, image): the decoded image comes back so a new photo can be shrunk without decoding it twice.
  function validImage(m, url, done) {
    var im = new Image(), finished = false, timer = setTimeout(function () { finish(false); }, 8000);
    function finish(ok) { if (finished) return; finished = true; clearTimeout(timer); im.onload = im.onerror = null; done(ok, ok ? im : null); }
    im.onload = function () { finish(im.naturalWidth === m.width && im.naturalHeight === m.height); };
    im.onerror = function () { finish(false); }; im.src = url;
  }
  function openFS(done) {
    if (!(window.tizen && tizen.filesystem)) { done(null); return; }
    var ended = false, timer = setTimeout(function () { finish(null); }, 2000);
    function finish(dir) { if (ended) return; ended = true; clearTimeout(timer); fsDir = dir; done(dir); }
    try {
      tizen.filesystem.resolve('wgt-private', function (root) {
        try { finish(root.resolve('cleanframe-art')); }
        catch (e) { try { finish(root.createDirectory('cleanframe-art')); } catch (ignore) { finish(null); } }
      }, function () { finish(null); }, 'rw');
    } catch (e) { finish(null); }
  }
  function openDB(done) {
    if (!window.indexedDB) { done(null); return; }
    var req, ended = false, timer = setTimeout(function () { finish(null); }, 2000);
    function finish(value) { if (ended) { if (value) value.close(); return; } ended = true; clearTimeout(timer); db = value; done(value); }
    try {
      req = window.indexedDB.open('cleanframe-art', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('cache'); };
      req.onsuccess = function () { finish(req.result); };
      req.onerror = function () { finish(null); };
    } catch (e) { finish(null); }
  }
  function load(done) {
    if (loaded) { done(current); return; }
    readers.push(done); if (loading) return; loading = true;
    var ended = false, timer = setTimeout(function () { finish(null); }, 12000);
    function finish(value) {
      if (ended) return; ended = true; clearTimeout(timer);
      current = value; loaded = true; loading = false;
      var queue = readers; readers = []; queue.forEach(function (fn) { fn(current); });
    }
    openFS(function (dir) {
      if (dir) {
        var m, f;
        try {
          m = JSON.parse(localStorage.getItem(META_KEY));
          // A full-size copy saved by an older build is fetched and saved again at screen size.
          if (!metadata(m) || oversize(m)) { finish(null); return; }
          f = dir.resolve(m.revision + '.jpg');
          if (!f.isFile || f.fileSize < 12 || f.fileSize > MAX) { finish(null); return; }
          validImage(m, f.toURI(), function (ok) { finish(ok ? record(m, f.toURI()) : null); });
        } catch (e) { finish(null); }
      } else openDB(function (store) {
        if (!store) { finish(null); return; }
        try {
          var req = store.transaction('cache').objectStore('cache').get('last');
          req.onsuccess = function () {
            var r = req.result, url;
            if (!r || !metadata(r.meta) || oversize(r.meta) || !r.blob || r.blob.size > MAX) { finish(null); return; }
            try { url = objectURL(r.blob); validImage(r.meta, url, function (ok) { finish(ok ? record(r.meta, url) : null); }); }
            catch (e) { finish(null); }
          };
          req.onerror = function () { finish(null); };
        } catch (e) { finish(null); }
      });
    });
  }
  // done(value, status): status is the HTTP status, or 0 when the request failed or was cut off.
  function request(url, binary, done, timeoutMs) {
    var xhr = new window.XMLHttpRequest(), ended = false;
    function finish(value) {
      if (ended) return; ended = true;
      var i = requests.indexOf(xhr); if (i >= 0) requests.splice(i, 1);
      var status = 0; try { status = xhr.status; } catch (e) { status = 0; }
      done(value, status);
    }
    try {
      xhr.open('GET', url, true); xhr.timeout = timeoutMs || (binary ? 8000 : 3500);
      authorize(xhr);
      if (binary) xhr.responseType = 'arraybuffer';
      xhr.onload = function () {
        if (xhr.status !== 200) { finish(null); return; }
        if (binary) finish(xhr.response && xhr.response.byteLength <= MAX ? xhr.response : null);
        else { try { finish(xhr.responseText.length <= 2048 ? JSON.parse(xhr.responseText) : null); } catch (e) { finish(null); } }
      };
      xhr.onprogress = function (event) { if (event.loaded > (binary ? MAX : 2048)) { xhr.abort(); finish(null); } };
      xhr.onerror = xhr.ontimeout = xhr.onabort = function () { finish(null); };
      requests.push(xhr); xhr.send();
    } catch (e) { finish(null); }
  }
  function tidy(done) {
    try {
      fsDir.listFiles(function (files) {
        var pointer;
        try { pointer = JSON.parse(localStorage.getItem(META_KEY)); } catch (e) { pointer = null; }
        files.forEach(function (file) {
          var obsolete = /^[a-f0-9]{64}\.jpg$/.test(file.name) && (!metadata(pointer) || file.name !== pointer.revision + '.jpg') && (!current || file.name !== current.revision + '.jpg') && (!retainedURL || retainedURL.indexOf('/' + file.name) < 0);
          if (!busy[file.name] && (obsolete || /^incoming-[0-9]+-[0-9]+\.tmp$/.test(file.name))) {
            try { fsDir.deleteFile(file.fullPath); } catch (e) { /* Retry on the next refresh. */ }
          }
        });
        done();
      }, done);
    } catch (e) { done(); }
  }
  function persist(m, bytes, blob, url, g, complete) {
    var ended = false, timer = setTimeout(function () { done(record(m, url)); }, 6000);
    function done(value) { if (ended) return; ended = true; clearTimeout(timer); complete(value); }
    if (fsDir) {
      var mine = ++saves, tmp, stream, data = new window.Uint8Array(bytes), i, part, tempName = 'incoming-' + g + '-' + (++copyNo) + '.tmp', photo = m.revision + '.jpg';
      busy[tempName] = (busy[tempName] || 0) + 1; busy[photo] = (busy[photo] || 0) + 1;
      var released = false, release = function () {
        if (released) return; released = true;
        [tempName, photo].forEach(function (name) { if (!--busy[name]) delete busy[name]; });
      };
      // Once persist() is called the save goes ahead even if cancel() follows at once (Home installs a
      // newly fetched photo straight away, which cancels): otherwise the next launch downloads it again.
      tidy(function () {
        if (ended) { release(); done(null); return; }
        try {
          // A complete JPEG is promoted before the last-good pointer. Overwrite
          // an orphan of the same revision too: it may be a corrupt old cache.
          tmp = fsDir.createFile(tempName);
          tmp.openStream('w', function (s) {
            stream = s;
            i = 0;
            // Write in 256 KiB steps, yielding between them so Home stays responsive while a new
            // photo (up to 12 MiB) is saved. A save that has started finishes even if the app is
            // hidden or the caller stops waiting, so the photo is not downloaded again next launch.
            (function step() {
              try {
                part = Array.prototype.slice.call(data.subarray(i, i + 262144)); stream.writeBytes(part); i += 262144;
                if (i < data.length) { setTimeout(step, 0); return; }
                stream.close(); stream = null;
                fsDir.moveTo(tmp.fullPath, fsDir.fullPath + '/' + photo, true, promote, function () { release(); done(record(m, url)); });
              } catch (e) { if (stream) { try { stream.close(); } catch (ignoreClose) { /* Best effort. */ } } release(); done(record(m, url)); }
            }());
          }, function () { release(); done(record(m, url)); });
        } catch (e) { release(); done(record(m, url)); }
      });
      function promote() {
        release();
        // The pointer only moves forward: a save that started earlier never replaces a later
        // one that has already been promoted, but does count if the later one gave up.
        if (mine < promoted) { done(null); return; }
        promoted = mine;
        try {
          localStorage.setItem(META_KEY, JSON.stringify(m));
          tidy(function () {});
          done(record(m, fsDir.resolve(m.revision + '.jpg').toURI()));
        } catch (e) { done(record(m, url)); }
      }
    } else if (db) {
      try {
        var tx = db.transaction('cache', 'readwrite');
        tx.objectStore('cache').put({ meta: m, blob: blob }, 'last');
        tx.oncomplete = tx.onerror = tx.onabort = function () { done(record(m, url)); };
      } catch (e) { done(record(m, url)); }
    } else done(record(m, url)); // Memory-only when private storage is unavailable.
  }
  // Two reads run side by side with the saved copy's load: ?quick=1 names the current photo at once,
  // and the full read also carries Art's picture settings (up to 800 ms on the TV), applied when it lands.
  // The photo is decided from the first answer, so a new photo never waits for the settings.
  // known(m), when given, hears that answer before the saved copy has finished loading.
  function refresh(done, known) {
    if (refreshing || document.hidden) { done(null); return; }
    refreshing = true; var g = epoch, base = 'http://' + host() + ':' + port(), meta = null, failed = 0, cacheRead = false, decided = false;
    function finish(value) {
      if (g !== epoch) return;
      refreshing = false; error = value ? null : 'Art Mode is unavailable. Your last wallpaper is kept.';
      if (value) current = value;
      done(value);
    }
    function heard(m) {
      if (g !== epoch) return;
      if (!metadata(m)) failed++;
      else if (!meta) { meta = m; if (known) known(m); }
      both();
    }
    request(base + '/current.json?quick=1', false, heard);
    request(base + '/current.json', false, function (m) { if (g === epoch && metadata(m) && m.look) setLook(m.look); heard(m); });
    load(function () { if (g !== epoch) return; cacheRead = true; both(); });
    function both() {
      if (decided || !cacheRead || !meta && failed < 2) return;
      decided = true;
      (function (m) {
        if (!metadata(m)) { finish(null); return; }
        if (current && current.revision === m.revision) { finish(current); return; }
        photo(base, m, g, finish);
      }(meta));
    }
  }
  // Downloads and checks a photo the bridge named. It is usable as soon as it decodes: the private
  // save (up to a few seconds on the TV) finishes in the background, and only the next launch reads it.
  function photo(base, m, g, done) {
    request(base + m.imageUrl, true, function (bytes) {
      if (g !== epoch) return;
      if (!bytes || bytes.byteLength < 12) { done(null); return; }
      var data = new window.Uint8Array(bytes), blob, url;
      if (data[0] !== 255 || data[1] !== 216 || data[data.length - 2] !== 255 || data[data.length - 1] !== 217) { done(null); return; }
      try { blob = new window.Blob([bytes], { type: 'image/jpeg' }); url = objectURL(blob); }
      catch (e) { done(null); return; }
      validImage(m, url, function (ok, im) {
        if (g !== epoch) return;
        if (!ok) { done(null); return; }
        shrink(m, im, bytes, blob, url, function (sm, sbytes, sblob, surl) {
          if (g !== epoch) return;
          persist(sm, sbytes, sblob, surl, g, function () {});
          done(record(sm, surl));
        });
      });
    });
  }
  // Home draws at 1920x1080, so a larger photo (Art Mode keeps 4K) is kept only at the size that still
  // covers the screen: a 4K photo decoded is about 33 MB of memory, at 1920x1080 about 8 MB.
  // Done once per new photo; if the browser cannot re-encode it, the original is kept.
  function oversize(m) { return Math.max(SCREEN_W / m.width, SCREEN_H / m.height) < 1; }
  function shrink(m, im, bytes, blob, url, done) {
    if (!oversize(m)) { done(m, bytes, blob, url); return; }
    var ended = false, timer = setTimeout(function () { finish(null); }, 10000), scale = Math.max(SCREEN_W / m.width, SCREEN_H / m.height);
    var w = Math.max(1, Math.round(m.width * scale)), h = Math.max(1, Math.round(m.height * scale)), c, ctx;
    function finish(small, smallBytes) {
      if (ended) return; ended = true; clearTimeout(timer);
      if (!small || !smallBytes) { done(m, bytes, blob, url); return; }
      var sm = {}, k, surl;
      for (k in m) if (Object.prototype.hasOwnProperty.call(m, k)) sm[k] = m[k];
      sm.width = w; sm.height = h;
      try { surl = objectURL(small); } catch (e) { done(m, bytes, blob, url); return; }
      // The full-size copy is no longer needed.
      urls = urls.filter(function (item) { if (item !== url) return true; window.URL.revokeObjectURL(item); return false; });
      done(sm, smallBytes, small, surl);
    }
    try {
      c = document.createElement('canvas'); c.width = w; c.height = h; ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, 0, 0, w, h);
      c.toBlob(function (small) {
        if (!small || small.size < 12 || small.size > MAX) { finish(null); return; }
        var reader = new window.FileReader();
        reader.onload = function () { finish(small, reader.result); };
        reader.onerror = function () { finish(null); };
        reader.readAsArrayBuffer(small);
      }, 'image/jpeg', 0.92);
    } catch (e) { finish(null); }
  }
  // While Home is hidden: one long request the bridge answers when the Art photo is no longer <since>
  // (or empty after 50 s). The new photo is downloaded and saved then, so Home shows it at once.
  // done(record or null, ms until the next wait). cancel() ends it without calling done.
  function watch(since, done) {
    var g = epoch, base = 'http://' + host() + ':' + port();
    if (!document.hidden) { done(null, 1000); return; }
    request(base + '/art/wait.json?since=' + (/^[a-f0-9]{64}$/.test(since || '') ? since : 'none'), false, function (m, status) {
      if (g !== epoch) return;
      if (status === 204) { done(null, 0); return; }
      // A bridge without this request (404) is asked again rarely; one that is down, after 30 s.
      if (!metadata(m)) { done(null, status === 404 ? 600000 : 30000); return; }
      if (current && current.revision === m.revision) { done(current, 0); return; }
      photo(base, m, g, function (value) {
        if (value) current = value;
        done(value, value ? 0 : 30000);
      });
    }, 60000);
  }
  function cancel() { epoch++; refreshing = false; requests.slice().forEach(function (xhr) { xhr.abort(); }); }
  window.FrameArt = { load: load, refresh: refresh, watch: watch, cancel: cancel, current: function () { return current; }, preview: preview,
    savePreview: function (revision, src) { try { localStorage.setItem(PREVIEW_KEY, JSON.stringify({ revision: revision, src: src })); } catch (e) { /* Preview is optional. */ } },
    status: function () { return { available: !!current, refreshing: refreshing, error: error }; },
    lookFor: lookStyle, appearanceFor: appearanceStyle, setAppearance: setAppearance,
    bridge: function () { return 'http://' + host() + ':' + port(); }, authorize: authorize,
    // Bound blob lifetimes once a new atomic bundle replaces every previous image.
    retain: function (url) { retainedURL = url; urls = urls.filter(function (item) { if (item === url || current && item === current.url) return true; window.URL.revokeObjectURL(item); return false; }); }
  };
})();
