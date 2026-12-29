/* CleanFrame Home. Static materials, local preferences and public Tizen app controls. */
(function () {
  'use strict';

  /* ---------- Bundled data ---------- */
  var ASSETS = 'assets/', ICONS = ASSETS + 'icons/', WP = ASSETS + 'wallpapers/';
  var CAP = 9, SCRIM_Y = 560;
  var DOCK_MODES = { both: { tw: 288, th: 200, pitch: 296 }, text: { tw: 288, th: 104, pitch: 296 }, icons: { tw: 176, th: 144, pitch: 184 } };
  var GRID_ROW = 240, GRID_COL = 344, COLS = 5;
  var ED_ROW = 80, ED_SEP = 56, ED_VIEW = 752;
  var PH_TOP = 220, PH_PITCH = 128, PH_FULL = 5, PH_HEIGHT = 944, PH_COMPACT_TOP = 144, PH_COMPACT_PITCH = 88, PH_COMPACT_VISIBLE = 9;
  var WALL_VISIBLE = 6, WALL_ROW = 92, WALL_DELAY = 200;
  var KEYS = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 27: 'back', 8: 'back', 10009: 'back', 461: 'back' };
  var FULL = 'Home holds nine apps. Remove one first.', LAST = 'Home needs one app';

  var PRIMARY_APPS = [
    { id: 'stremio', name: 'Stremio', mark: true, appId: 'IkWsFHtOY9.Stremio' },
    { id: 'netflix', name: 'Netflix', mark: true, appId: 'org.tizen.netflix-app' },
    { id: 'disneyplus', name: 'Disney+', mark: true, appId: 'MCmYXNxgcu.DisneyPlus' },
    { id: 'youtube', name: 'YouTube', mark: true, appId: '9Ur5IzDKqV.TizenYouTube' },
    { id: 'appletv', name: 'Apple TV', mark: true, appId: 'com.samsung.tv.aria-video' },
    { id: 'primevideo', name: 'Prime Video', mark: true, appId: 'org.tizen.primevideo' },
    { id: 'abciview', name: 'ABC iview', mark: true, appId: 'mWK87Xghap.ABCiview' },
    { id: 'sbs', name: 'SBS On Demand', mark: true, appId: 'OyE7OuxlUi.SBSOnDemand' },
    { id: 'applemusic', name: 'Apple Music', mark: true, appId: 'org.tizen.apple.apple-music' }
  ];
  var PRIMARY = PRIMARY_APPS.map(function (a) { return a.id; }), APPS = PRIMARY_APPS.slice(), ALPHA = [];
  var WALLS = window.CleanFrameWallpapers || [{ id: 'misty', name: 'Misty coast', tone: 'light', ut: { tr: 'mist', br: 'mist' }, frostVeil: .20 }];
  var ADAPTIVE_INK = window.CleanFrameAdaptiveInk || {};
  WALLS.forEach(function (w) { w.ut = w.ut || { tr: 'light', br: 'light' }; w.frostVeil = w.frostVeil || .12; });
  var MODES = [
    { id: 'fixed', name: 'Fixed', min: 0 }, { id: 'open', name: 'Each time Home opens', min: 0 },
    { id: '5', name: 'Every 5 minutes', min: 5 }, { id: '15', name: 'Every 15 minutes', min: 15 },
    { id: '60', name: 'Every hour', min: 60 }
  ];
  var onlinePreview = window.location.protocol === 'http:' && window.location.search === '?preview=serif';
  var serifPreview = onlinePreview || (window.location.protocol === 'file:' && !!window.tizen);
  var metWorks = WALLS.filter(function (w) { return w.met; });
  if (serifPreview) MODES = [
    { id: 'fixed', name: 'Fixed', min: 0 }, { id: 'open', name: 'Each time Home opens', min: 0 },
    { id: 'met1', name: 'Every minute', min: 1 }, { id: 'met2', name: 'Every 2 minutes', min: 2 },
    { id: 'met3', name: 'Every 3 minutes', min: 3 }, { id: 'met5', name: 'Every 5 minutes', min: 5 },
    { id: 'met', name: 'Every 15 minutes', min: 15 }
  ];
  if (serifPreview) WALLS = WALLS.filter(function (item) { return !!item.met; });
  var KEY = serifPreview ? 'cleanframe.preview.serif.v1' : 'cleanframe.home.v1', storageOk = true, catalog = { loading: false, loaded: false, error: null, request: 0, revision: 0 };
  var INPUTS = [], inputScan = { loading: false, request: 0 };
  var QA = window.ShoreQA = { minuteMs: window.ShoreQA && window.ShoreQA.minuteMs || 60000 };
  var FONTS = {
    manrope: { name: 'Manrope', family: 'Manrope', display: 600, ui: 500, clock: 500 },
    allo: { name: 'Allo Sharp', family: 'Allo', display: 420, ui: 380, clock: 380 },
    allofriendly: { name: 'Allo Friendly', family: 'Allo', display: 420, ui: 380, clock: 380 },
    montreal: { name: 'Neue Montreal', family: 'Study Montreal', display: 300, ui: 400, clock: 300 },
    mori: { name: 'Mori', family: 'Study Mori', display: 200, ui: 400, clock: 200 },
    pangram: { name: 'Pangram Sans', family: 'Study Pangram', display: 300, ui: 400, clock: 300 },
    geist: { name: 'Geist', family: 'Study Geist', display: 300, ui: 400, clock: 300 },
    newsreader: { name: 'Newsreader', family: 'Study Newsreader', display: 400, ui: 400, clock: 400 }
  };
  var PRIVATE_FONTS = window.CleanFramePrivateFontIDs || [], fontMetrics = {}, unavailableFonts = {}, widthCache = {}, fontRevision = 0, fontsReady = false;
  var LOOK_VALUES = {
    bg: ['dark', 'light', 'photo'], layout: ['list', 'dock', 'horizon'], apps: ['icons', 'both', 'text'], controls: ['icons', 'both', 'text'],
    focus: ['type', 'glass', 'solid'], material: ['soft', 'frost', 'tint'], title: ['below', 'above'],
    frame: ['off', 'slim', 'wide'], border: ['paper', 'sand', 'charcoal'], idle: ['off', '20', '60', '300'],
    brightness: ['55', '70', '85', '100'], light: ['off', 'soft', 'gallery', 'dramatic'], warmth: ['neutral', 'warm', 'cool']
  };
  if (serifPreview) LOOK_VALUES.brightness = ['5', '10', '20', '25', '30', '35', '55', '70', '85', '100'];
  if (serifPreview) LOOK_VALUES.border.push('auto', 'vermillion');
  fontChoices();
  var LOOK_NAMES = { bg: 'Background', layout: 'Layout', apps: 'App display', font: 'Typography', controls: 'Home controls', focus: 'Focus', material: 'Material', frame: 'Inset', border: 'Frame colour', idle: 'Hide controls', brightness: 'Idle brightness', title: 'App name', wall: 'Wallpaper', mode: 'Rotation', light: 'Lighting', warmth: 'Light tone' };
  var VALUE_NAMES = {
    dark: 'Dark', light: 'Light', photo: 'Photo', list: 'List', dock: 'Dock', horizon: 'Horizon', type: 'Type', glass: 'Glass', solid: 'Solid',
    soft: 'Soft', frost: 'Frost', tint: 'Clear tint', icons: 'Icons', both: 'Icons and text', text: 'Text', below: 'Below', above: 'Above',
    off: 'Off', slim: 'Slim', wide: 'Wide', paper: 'Paper', sand: 'Sand', charcoal: 'Charcoal', auto: 'Match type', vermillion: 'Vermilion', gallery: 'Gallery', dramatic: 'Dramatic', neutral: 'Neutral', warm: 'Warm', cool: 'Cool', '20': '20 s', '60': '1 min', '300': '5 min'
  };
  var UTIL = { advance: ['Next artwork', 'advance'], art: ['Art Mode', 'art'], apps: ['All apps', 'apps'], inputs: ['Inputs', 'inputs'], settings: ['Settings', 'settings'] };
  var MSG = {
    leave: { title: 'Leave Home?', line: 'Open Samsung Home?', note: '', actions: [['stay', 'Stay'], ['samsung', 'Samsung Home']] }
  };
  var SVG = {
    advance: '<path d="M20 10a8 8 0 1 0-1 6M20 4v6h-6"/>',
    inputs: '<path d="M3 8h18v5l-3 4H6l-3-4Z"/><path d="M8 11.5h8"/>',
    art: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="9.8" r="1.5"/><path d="m4.5 17.5 4.5-4.5 3 3 2.5-2.5 5 5"/>',
    apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    arrange: '<path d="M4 8.5h14M15 5.5l3 3-3 3M20 15.5H6M9 12.5l-3 3 3 3"/>',
    settings: '<path d="m9 3-.6 2.4-2 1.2L4 6l-2 3.5L3.8 11v2L2 14.5 4 18l2.4-.6 2 1.2L9 21h6l.6-2.4 2-1.2 2.4.6 2-3.5-1.8-1.5v-2L22 9.5 20 6l-2.4.6-2-1.2L15 3Z"/><circle cx="12" cy="12" r="3.2"/>',
    home: '<path d="M4 11 12 4.5l8 6.5v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"/>',
    undo: '<path d="M9 6 5 10l4 4"/><path d="M5 10h9.5a4.5 4.5 0 0 1 0 9H11"/>',
    check: '<path d="m5.5 12.5 4 4 9-9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="m14.5 5-7 7 7 7"/>',
    right: '<path d="m9.5 5 7 7-7 7"/>',
    up: '<path d="m5 15.5 7-7 7 7"/>',
    down: '<path d="m5 8.5 7 7 7-7"/>',
    updown: '<path d="m7.5 9.5 4.5-4.5 4.5 4.5M7.5 14.5l4.5 4.5 4.5-4.5"/>',
    tv: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.5M12 17.3v.1"/>'
  };

  /* ---------- State ---------- */
  var REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var S = {
    variant: 'B', geom: 'broad', c: null, stack: null,
    sel: null, selIdx: 0, lastUtil: 0, appsFocus: null, settingsFocus: 'layout', appearanceFocus: 'bg', detailFocus: {},
    undo: [], removedAt: {}, note: null, err: null,
    writes: 0, failed: 0, log: [], logN: 0, lastLaunch: null, press: null,
    wallShown: null, wallPending: null, wallError: null,
    shown: null, pending: null, lookError: null, bundleKey: null, previewBundle: null, reflow: false, fontSwitch: false
  };
  var scroll = { first: 0, off: 0, photo: 0, photoArrange: 0 };
  function pick(v, list, fallback) {
    v = String(v || '').toLowerCase();
    for (var i = 0; i < list.length; i++) if (list[i].toLowerCase() === v) return list[i];
    return fallback;
  }
  function lookOf(c) {
    var look = { wall: c.wall };
    Object.keys(LOOK_VALUES).forEach(function (key) { look[key] = c[key]; });
    return look;
  }
  function materialApplies(c) { c = c || S.c; return c.bg === 'photo' && (c.layout === 'dock' || (c.layout === 'list' && c.focus === 'glass')); }

  /* ---------- Helpers ---------- */
  function app(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return null; }
  /* HDMI inputs reported by the TV can be pinned like apps. Their IDs contain no dot, so they never fall back to a native app ID. */
  function inputId(id) { return typeof id === 'string' && /^hdmi-\d+$/.test(id); }
  function inputPort(n) { return typeof n === 'number' && isFinite(n) && n >= 0 && n <= 99 && Math.floor(n) === n; }
  /* Owner-chosen device types label HDMI ports; the TV reports only type and port number. [id, name, icon]. */
  var DEVICE_TYPES = [['hdmi', '', 'device-hdmi'], ['appletv', 'Apple TV', 'appletv'], ['playstation', 'PlayStation', 'playstation'],
    ['xbox', 'Xbox', 'device-console'], ['switch', 'Nintendo Switch', 'device-handheld'], ['console', 'Games console', 'device-console'],
    ['settop', 'Cable box', 'device-settop'], ['disc', 'Blu-ray player', 'device-disc'], ['computer', 'Computer', 'device-computer'],
    ['stick', 'Streaming stick', 'device-stick'], ['soundbar', 'Soundbar', 'device-soundbar']];
  var DEVICES = {};
  function deviceType(id) { for (var i = 0; i < DEVICE_TYPES.length; i++) if (DEVICE_TYPES[i][0] === id) return DEVICE_TYPES[i]; return DEVICE_TYPES[0]; }
  function portDevice(n) { return deviceType(DEVICES.hasOwnProperty(String(n)) ? DEVICES[String(n)] : 'hdmi'); }
  function portName(n) { return portDevice(n)[1] || 'HDMI ' + n; }
  function labelInput(a) {
    var d = portDevice(a.input);
    a.name = (d[1] ? d[1] + ' · ' : '') + 'HDMI ' + a.input;
    a.brand = d[2]; a.mark = true; return a;
  }
  function inputApp(n) {
    var id = 'hdmi-' + n, a = app(id);
    if (!a) { a = { id: id, appId: id, input: n }; APPS.push(a); }
    return labelInput(a);
  }
  function cleanDevices(raw) {
    var out = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) Object.keys(raw).slice(0, 100).forEach(function (key) {
      if (/^\d{1,2}$/.test(key) && typeof raw[key] === 'string' && raw[key] !== 'hdmi' && deviceType(raw[key])[0] === raw[key]) out[key] = raw[key];
    });
    return out;
  }
  function isInput(a) { return !!a && a.input !== undefined; }
  function wall(id) { for (var i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) return WALLS[i]; return null; }
  function wallIndex(id) { for (var i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) return i; return 0; }
  function frostClass(w) { var i = [.12, .20, .30, .36, .44, .50].indexOf(w.frostVeil); return i > 0 ? ' fv-' + (i + 1) : ''; }
  function wallClasses(w) { return frostClass(w) + (w.listColumn ? ' lc-' + w.listColumn : '') + (w.dockQuiet ? ' db-quiet' : '') + (w.clockMist ? ' tl-mist' : '') + (w.clockInset ? ' clock-inset' : ''); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function without(list, id) { return list.filter(function (x) { return x !== id; }); }
  function same(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function onHome(id) { return S.c.home.indexOf(id) >= 0; }
  function top() { return S.stack[S.stack.length - 1]; }
  function push(e) { S.stack.push(e); return e; }
  function pop() { if (S.stack.length > 1) S.stack.pop(); }
  function px(n) { return n.toFixed(2) + 'px'; }
  function icon(name, cls, underlay) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">'
      + (underlay ? '<g class="ut-underlay" transform="translate(0 .5)">' + SVG[name] + '</g><g class="ut-ink">' + SVG[name] + '</g>' : SVG[name]) + '</svg>';
  }
  function badge(on) {
    return on
      ? '<svg class="badge is-on" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path class="badge-tick" d="m7.6 12.4 3 3 5.8-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg class="badge is-off" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  }
  function log(text) { S.log.unshift('#' + (++S.logN) + ' ' + text); if (S.log.length > 10) S.log.pop(); }

  var maskSupport = 'webkitMaskImage' in document.documentElement.style || 'maskImage' in document.documentElement.style, markProbes = {};
  function probeMark(id) {
    if (markProbes[id]) return;
    var im = new Image(); markProbes[id] = 'loading';
    im.onload = function () { markProbes[id] = 'ok'; };
    im.onerror = function () {
      markProbes[id] = 'bad';
      Array.prototype.forEach.call(document.querySelectorAll('[data-mark="' + id + '"]'), function (el) { el.className += ' is-bad'; });
    };
    im.src = ICONS + id + '.svg';
  }
  /* Optical placement is identical for the CSS mask and the image fallback. */
  function markHtml(id, w, h, size) {
    var m = window.FrameIconMetrics && window.FrameIconMetrics[id], st;
    if (m) {
      var weight = clamp(Math.pow(0.45 / m.fill, 0.3), 0.84, 1.25);
      var k = Math.min(w / m.w, h / m.h, size * weight / Math.sqrt(m.w * m.h)), s = m.n * k;
      st = 'width:' + px(s) + ';height:' + px(s) + ';left:' + px(w / 2 - (m.x + m.w / 2) * k) + ';top:' + px(h / 2 - (m.y + m.h / 2) * k);
    } else st = 'width:' + w + 'px;height:' + h + 'px;left:0;top:0;object-fit:contain';
    probeMark(id);
    return '<span class="mark' + (markProbes[id] === 'bad' ? ' is-bad' : '') + '" data-mark="' + id + '" style="width:' + w + 'px;height:' + h + 'px">'
      + (maskSupport ? '<span class="mk" style="' + st + ';-webkit-mask-image:url(' + ICONS + id + '.svg);mask-image:url(' + ICONS + id + '.svg)"></span>' : '<img alt="" src="' + ICONS + id + '.svg" style="' + st + '">') + '</span>';
  }
  function appMark(a, w, h, size) {
    if (serifPreview && (a.id === 'primevideo' || a.name === 'Plex')) {
      return '<span class="service-type" style="font-size:' + px(w * .37) + '">' +
        (a.id === 'primevideo' ? 'prime<br>video' : 'PLEX') + '</span>';
    }
    if (a.mark && (maskSupport || S.c.bg !== 'light')) return markHtml(a.brand || a.id, w, h, size);
    var words = a.name.split(/\s+/), letters = words[0].charAt(0) + (words.length > 1 ? words[1].charAt(0) : '');
    return '<span class="mark monogram' + (a.icon ? ' native-icon' : '') + '" style="width:' + w + 'px;height:' + h + 'px;font-size:' + Math.round(size * .65) + 'px"><span>' + esc(letters.toUpperCase()) + '</span>'
      + (a.icon ? '<img alt="" data-native-icon="true" src="' + esc(a.icon) + '">' : '') + '</span>';
  }
  function smallMark(a) { return appMark(a, 56, 44, 36); }
  var measureCanvas = document.createElement('canvas'), measureContext = measureCanvas.getContext('2d'), measureSpan = document.createElement('span');
  measureSpan.setAttribute('aria-hidden', 'true');
  measureSpan.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden;white-space:pre;font-synthesis:none;';
  document.body.appendChild(measureSpan);
  function homeFont() { return S.shown && S.shown.font || 'manrope'; }
  function fontRole(id, role, size) {
    var f = FONTS[id], serif = id === 'newsreader';
    return { family: f.family,
      weight: role === 'display' ? f.display : role === 'clock' ? f.clock : serif ? 400 : f.ui,
      opsz: serif ? role === 'display' ? 72 : role === 'clock' ? 48 : role === 'ui' && (!size || size === 28) ? 28 : 36 : 0 };
  }
  function measureFace(id, faces) {
    var result = { roles: {}, digits: [], digitCell: 0 }, roles = { display: [88, 76, 56], clock: [48], primary: [30, 32, 34, 36, 40], ui: [28, 30, 48] };
    var face = id === 'newsreader' ? faces[0][0] : null, original = face ? face.variationSettings : '', r, widths, min, max;
    Object.keys(roles).forEach(function (role) {
      result.roles[role] = {};
      // Canvas has no optical-size property. Set this face's default only while measuring;
      // CSS specifies each rendered role explicitly, and the descriptor is restored below.
      roles[role].forEach(function (size) {
        r = fontRole(id, role, size);
        if (face) face.variationSettings = r.opsz ? '"opsz" ' + r.opsz : original;
        measureContext.font = r.weight + ' ' + size + 'px "' + r.family + '"';
        var m = measureContext.measureText('H'), d = measureContext.measureText('gjpqy');
        result.roles[role][size] = { cap: m.actualBoundingBoxAscent || size * .72, ascent: m.fontBoundingBoxAscent || size * 1.066, descent: m.fontBoundingBoxDescent || size * .3, lower: d.actualBoundingBoxDescent || size * .255 };
      });
    });
    if (face) face.variationSettings = original;
    r = fontRole(id, 'clock');
    measureSpan.style.font = r.weight + ' 48px/64px "' + r.family + '"';
    measureSpan.style.letterSpacing = '0'; measureSpan.style.fontVariantNumeric = 'tabular-nums';
    measureSpan.style.fontVariationSettings = r.opsz ? '"opsz" ' + r.opsz : 'normal';
    widths = '0123456789'.split('').map(function (n) { measureSpan.textContent = n; return measureSpan.getBoundingClientRect().width; });
    min = Math.min.apply(Math, widths); max = Math.max.apply(Math, widths);
    result.digits = widths; result.digitCell = max - min > .02 ? max : 0;
    return result;
  }
  function fontChoices() {
    LOOK_VALUES.font = Object.keys(FONTS).filter(function (id) { return id === 'manrope' || PRIVATE_FONTS.indexOf(id) >= 0 && !unavailableFonts[id]; });
  }
  function retryFontFaces(id) {
    // A rejected CSS FontFace cannot load again. Recreate only that failed family's
    // rules; the displayed family's faces and the rest of the stylesheet stay intact.
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var rules, i, rule, family, css;
      try { rules = sheet.cssRules; } catch (e) { return; }
      if (!rules) return;
      for (i = 0; i < rules.length; i++) {
        rule = rules[i];
        if (rule.type !== 5) continue;
        family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
        if (family !== FONTS[id].family) continue;
        css = rule.cssText; sheet.deleteRule(i); sheet.insertRule(css, i);
      }
    });
  }
  function loadFont(id, done) {
    var f = FONTS[id], weights = [f.display], timer, ended = false;
    if (fontMetrics[id]) { done(true); return; }
    if (!document.fonts || !document.fonts.load) { if (id === 'manrope') { fontMetrics.manrope = measureFace('manrope', []); fontsReady = true; done(true); } else done(false, 'unsupported'); return; }
    if (unavailableFonts[id]) retryFontFaces(id);
    if (id !== 'newsreader' && weights.indexOf(f.ui) < 0) weights.push(f.ui);
    function finish(ok, reason, faces) {
      if (ended) return;
      ended = true; clearTimeout(timer);
      if (ok) {
        fontMetrics[id] = measureFace(id, faces); delete unavailableFonts[id];
        // Measurements and cached markup belong to a particular loaded font.
        widthCache = {}; fontRevision++;
        if (id === 'manrope') fontsReady = true;
      } else if (reason !== 'timeout') unavailableFonts[id] = true;
      fontChoices(); done(ok, reason);
    }
    timer = setTimeout(function () { finish(false, 'timeout'); }, 3000);
    Promise.all(weights.map(function (weight) { return document.fonts.load(weight + ' 88px "' + f.family + '"'); })).then(function (faces) {
      finish(faces.every(function (list) { return list.length > 0 && list.every(function (face) { return face.status === 'loaded'; }); }), 'load', faces);
    }, function () { finish(false, 'load'); });
  }
  var baselineRecovery = false;
  function ensureFont(id, done) {
    loadFont('manrope', function (ok, reason) {
      if (!ok && id === 'manrope') {
        // The local fallback keeps Home usable if the baseline face is slow or missing.
        fontMetrics.manrope = measureFace('manrope', []); fontMetrics.manrope.fallback = true; fontsReady = true;
        done(true, reason);
        if (!baselineRecovery && document.fonts && document.fonts.ready) {
          baselineRecovery = true;
          document.fonts.ready.then(function () {
            delete fontMetrics.manrope; delete unavailableFonts.manrope;
            loadFont('manrope', function (loaded) {
              if (!loaded) { fontMetrics.manrope = measureFace('manrope', []); fontMetrics.manrope.fallback = true; fontsReady = true; }
              render();
            });
          });
        }
        return;
      }
      if (!ok || id === 'manrope') done(ok, reason); else loadFont(id, done);
    });
  }
  function fontShift(role, size) {
    var id = homeFont(), base = fontMetrics.manrope, metrics = fontMetrics[id], a, b;
    if (id === 'manrope' || !base || !metrics) return 0;
    a = base.roles[role][size]; b = metrics.roles[role][size];
    return (a.ascent - a.descent - a.cap - b.ascent + b.descent + b.cap) / 2;
  }
  function textWidth(text, size, weight, spacing, role) {
    var id = homeFont(), r = fontRole(id, role || 'ui', size), key, width;
    if (id !== 'manrope') { weight = r.weight; spacing = role === 'display' ? -size * .01 : 0; }
    key = [id, role || 'ui', text, size, weight, spacing].join('|');
    if (widthCache.hasOwnProperty(key)) return widthCache[key];
    if (r.opsz) {
      measureSpan.style.font = weight + ' ' + size + 'px "' + r.family + '"';
      measureSpan.style.fontVariationSettings = '"opsz" ' + r.opsz;
      measureSpan.style.fontVariantNumeric = 'normal'; measureSpan.style.letterSpacing = '0'; measureSpan.textContent = text;
      width = measureSpan.getBoundingClientRect().width;
    } else {
      measureContext.font = (weight || 500) + ' ' + size + 'px "' + r.family + '", Arial, sans-serif';
      width = measureContext.measureText(text).width;
    }
    width += Math.max(0, text.length - 1) * (spacing || 0);
    // Do not retain fallback measurements made before the baseline font is ready.
    if (fontMetrics[id] && !fontMetrics[id].fallback) widthCache[key] = width;
    return width;
  }
  function dockLabelSize(id) { return S.c.apps === 'text' ? (textWidth(app(id).name, 40, 600, -.8, 'primary') > 264 ? 34 : 40) : textWidth(app(id).name, 36, 500, -.8, 'primary') > 280 ? 32 : 36; }
  function reducedDockLabel(id) { return S.c.apps !== 'icons' && dockLabelSize(id) === (S.c.apps === 'text' ? 34 : 32); }
  function actionWidth(text) { return clamp(Math.ceil(textWidth(text, 30, 500, -.3) + 40), 288, 400); }
  function photoLabel(id, compact) {
    var text = app(id).name, size = compact ? 56 : 88, limit = compact ? 640 : 992, width = textWidth(text, size, 600, -1.8, 'display');
    if (!compact && width > limit) { size = 76; width = textWidth(text, size, 600, -1.8, 'display'); }
    // Newsreader's ninth compact Type row otherwise enters the lower fade by .63px.
    return { size: size, top: (compact ? 10.66 : size === 76 ? 10.36 : 9.68) + fontShift('display', size) - (compact && homeFont() === 'newsreader' ? .7 : 0), width: Math.min(limit, width), ellipsis: width > limit };
  }
  function listPlateWidth(id, compact) {
    if (S.c.apps === 'icons') return compact ? 120 : 144;
    var text = S.c.apps === 'text';
    return clamp(Math.ceil(photoLabel(id, compact).width + (text ? 84 : compact ? 156 : 184)), text ? 280 : 360, text ? compact ? 724 : 1076 : compact ? 796 : 1176);
  }

  /* Keyed children: elements persist by key so transforms animate instead of re-creating.
     Children are absolutely positioned, so DOM order never needs to change. */
  function keyed(parent, items, update) {
    var map = parent._k || (parent._k = {}), seen = {}, i, it, el, isNew, k;
    for (i = 0; i < items.length; i++) {
      it = items[i]; el = map[it.key]; isNew = !el;
      if (isNew) { el = document.createElement('div'); map[it.key] = el; }
      update(el, it, i);
      if (isNew) parent.appendChild(el);
      seen[it.key] = 1;
    }
    for (k in map) if (map.hasOwnProperty(k) && !seen[k]) { if (map[k].parentNode === parent) parent.removeChild(map[k]); delete map[k]; }
  }
  function setContent(el, sig, renderContent) {
    sig += '|' + catalog.revision + '|' + fontRevision;
    if (el._sig === sig) return;
    el.innerHTML = renderContent();
    el._sig = sig;
    Array.prototype.forEach.call(el.querySelectorAll('[data-native-icon]'), function (img) {
      function ready() { img.parentNode.classList.add('has-native-icon'); }
      function failed() { img.style.display = 'none'; img.parentNode.classList.remove('has-native-icon'); }
      img.onload = ready; img.onerror = failed;
      if (img.complete) { if (img.naturalWidth) ready(); else failed(); }
    });
  }
  function setHTML(el, html) { if (el._html !== html) { el._html = html; el.innerHTML = html; } }
  function attrs(el, z, i, action) {
    // The preview renders the real app highlight but cannot receive remote actions.
    if (z === 'app' && top().id !== 'home') {
      el.removeAttribute('data-z'); el.removeAttribute('data-i'); el.removeAttribute('data-action');
      return;
    }
    el.setAttribute('data-z', z); el.setAttribute('data-i', String(i)); el.setAttribute('data-action', action);
  }

  /* ---------- Saved preferences ---------- */
  function safeId(id) { return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,160}$/.test(id) && ['constructor', 'prototype', '__proto__'].indexOf(id) < 0; }
  function safeIcon(path) { return typeof path === 'string' && path.length < 2048 && /^(?:\/[^\/]|file:\/\/\/|wgt-package:\/\/\/)/.test(path) ? path : ''; }
  function load() {
    var keys = serifPreview ? [KEY] : [KEY, 'cleanframe.shore.v1'], raw, saved, i;
    for (i = 0; i < keys.length; i++) {
      try {
        raw = localStorage.getItem(keys[i]);
        if (!raw) continue;
        saved = JSON.parse(raw);
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
      } catch (e) { storageOk = false; }
    }
    return null;
  }
  function clean(saved) {
    var s = saved && typeof saved === 'object' ? saved : {}, modern = s.look && typeof s.look === 'object' ? s.look : s;
    var legacyList = s.theme === 'list', h = [], recent = [], records = Array.isArray(s.appRecords) ? s.appRecords : [];
    DEVICES = cleanDevices(s.devices);
    APPS.forEach(function (a) { if (isInput(a)) labelInput(a); });
    records.slice(0, 256).forEach(function (a) {
      // Older builds may have rewritten a pin as a normal app without its port.
      if (a && inputId(a.id)) {
        if (inputPort(a.input) && a.id === 'hdmi-' + a.input) inputApp(a.input);
        return;
      }
      if (!a || !safeId(a.id) || !safeId(a.appId) || inputId(a.appId) || typeof a.name !== 'string' || !a.name.trim() || app(a.id)) return;
      APPS.push({ id: a.id, appId: a.appId, name: a.name.slice(0, 160), brand: ['hbomax', 'spotify', 'tubi'].indexOf(a.brand) >= 0 ? a.brand : '', mark: ['hbomax', 'spotify', 'tubi'].indexOf(a.brand) >= 0, icon: safeIcon(a.icon) });
    });
    (Array.isArray(s.home) ? s.home : Array.isArray(s.dock) ? s.dock : []).forEach(function (id) {
      if (!safeId(id) || h.indexOf(id) >= 0 || h.length >= CAP) return;
      if (!app(id) && id.indexOf('.') > 0) APPS.push({ id: id, appId: id, name: id.split('.').pop(), mark: false });
      if (app(id)) h.push(id);
    });
    if (!h.length) h = PRIMARY.slice();
    (Array.isArray(s.recent) ? s.recent : []).forEach(function (id) { if (safeId(id) && app(id) && h.indexOf(id) < 0 && recent.indexOf(id) < 0 && recent.length < 5) recent.push(id); });
    return {
      bg: pick(modern.bg, LOOK_VALUES.bg, legacyList ? 'dark' : 'photo'), layout: pick(modern.layout, LOOK_VALUES.layout, legacyList ? 'list' : 'dock'),
      frame: pick(modern.frame, LOOK_VALUES.frame, 'off'), border: pick(modern.border, LOOK_VALUES.border, 'paper'),
      title: pick(modern.title, LOOK_VALUES.title, modern.title === 'compact' ? 'above' : 'below'), idle: pick(modern.idle, LOOK_VALUES.idle, 'off'),
      brightness: pick(modern.brightness, LOOK_VALUES.brightness, '85'), light: pick(modern.light, LOOK_VALUES.light, 'gallery'), warmth: pick(modern.warmth, LOOK_VALUES.warmth, 'neutral'),
      apps: pick(modern.apps, LOOK_VALUES.apps, legacyList ? 'text' : 'both'), controls: pick(modern.controls, LOOK_VALUES.controls, 'both'),
      focus: pick(modern.focus, LOOK_VALUES.focus, legacyList ? 'type' : 'glass'), material: pick(modern.material, LOOK_VALUES.material, 'soft'),
      font: pick(modern.font, LOOK_VALUES.font, 'manrope'), wall: wall(modern.wall || s.wallpaper) ? modern.wall || s.wallpaper : WALLS[0].id,
      home: h, recent: recent, lastApp: h.indexOf(s.lastApp) >= 0 ? s.lastApp : h[0], devices: DEVICES,
      mode: pick(s.mode, MODES.map(function (m) { return m.id; }), 'fixed')
    };
  }
  function serialise(c) {
    var out = {};
    Object.keys(c).forEach(function (key) { out[key] = c[key]; });
    if (serifPreview) {
      out.serifArt = 2;
      out.serifShortcuts = 2;
      out.serifFullBleed = true;
      out.gallerySync = 1;
    }
    out.version = 2; out.look = lookOf(c); out.dock = c.home.slice(); out.wallpaper = c.wall;
    out.theme = c.layout === 'list' ? 'list' : 'shore';
    out.appRecords = [];
    c.home.concat(c.recent).forEach(function (key) {
      var a = app(key);
      if (!a || PRIMARY.indexOf(key) >= 0 || out.appRecords.some(function (r) { return r.id === key; })) return;
      out.appRecords.push(isInput(a) ? { id: a.id, appId: a.appId, name: a.name, input: a.input } : { id: a.id, appId: a.appId, name: a.name, brand: a.brand || '', icon: a.icon || '' });
    });
    return out;
  }
  function initialise() {
    var saved = load(), initial;
    if (serifPreview && metWorks.length && (!saved || saved.serifArt !== 2)) {
      saved = saved || {};
      saved.look = saved.look || {};
      var look = saved.look;
      look.layout = look.layout || 'horizon';
      look.controls = look.controls || 'icons';
      if (!look.font || look.font === 'newsreader') look.font = 'manrope';
      if (!look.frame || look.frame === 'slim') look.frame = 'off';
      if (!look.focus || look.focus === 'glass') look.focus = 'solid';
      look.bg = 'photo';
      look.wall = metWorks[0].id;
      saved.mode = 'met';
    }
    if (serifPreview && saved && !saved.serifShortcuts) {
      var spotify = 'rJeHak5zRg.Spotify';
      saved.home = ['youtube', 'netflix', 'disneyplus', 'primevideo', spotify, 'appletv'];
      saved.lastApp = 'youtube';
      saved.appRecords = Array.isArray(saved.appRecords) ? saved.appRecords : [];
      saved.appRecords.unshift({ id: spotify, appId: spotify, name: 'Spotify', brand: 'spotify' });
    }
    if (serifPreview && saved && saved.serifShortcuts !== 2) {
      var plex = 'kIciSQlYEM.plex', prime = saved.home.indexOf('primevideo');
      if (prime >= 0 && saved.home.length < CAP && saved.home.indexOf(plex) < 0) {
        saved.home.splice(prime + 1, 0, plex);
        saved.appRecords.push({ id: plex, appId: plex, name: 'Plex' });
      }
    }
    if (serifPreview && saved && saved.look && !saved.serifFullBleed) {
      saved.look.frame = 'off';
    }
    if (serifPreview && saved && saved.look && !saved.gallerySync) {
      if (saved.mode === 'met') saved.mode = 'met5';
      if (saved.look.brightness === '85' || !saved.look.brightness) saved.look.brightness = '20';
    }
    S.c = clean(saved);
    if (serifPreview && !WALLS.some(function (item) { return item.id === S.c.wall; })) S.c.wall = metWorks[0].id;
    initial = next(S.c.home.slice(), S.c.recent.slice());
    S.stack = [{ id: 'home', f: { zone: 'apps', u: 0 } }];
    S.sel = S.c.lastApp; S.selIdx = S.c.home.indexOf(S.sel);
    if (saved && initial.mode === 'open') initial.wall = WALLS[(wallIndex(initial.wall) + 1) % WALLS.length].id;
    // Keep the old schema keys alongside the builder values for in-place updates.
    try { localStorage.setItem(KEY, JSON.stringify(serialise(initial))); S.c = initial; storageOk = true; } catch (e) { storageOk = false; }
  }
  function clearSession() { S.undo = []; S.removedAt = {}; S.note = null; S.err = null; }
  function begin() { S.note = null; }
  function next(home, recent) { var c = lookOf(S.c); c.home = home; c.recent = recent; c.lastApp = S.c.lastApp; c.mode = S.c.mode; c.devices = S.c.devices; return c; }
  function snap() { return { home: S.c.home.slice(), recent: S.c.recent.slice() }; }
  function pushRecent(list, id) { return [id].concat(without(list, id)).slice(0, 5); }
  function write(c, label) {
    try { localStorage.setItem(KEY, JSON.stringify(serialise(c))); }
    catch (e) { storageOk = false; S.failed++; S.err = label; log('Not saved: ' + label); return false; }
    if (c.wall !== S.c.wall || c.mode !== S.c.mode) resetRotation();
    storageOk = true; S.c = c; S.writes++; S.err = null; log('Saved: ' + label);
    return true;
  }
  function errText(lifted) {
    return 'Couldn’t save. Nothing changed.';
  }
  function statusHtml(def, lifted) {
    if (S.err) return '<span class="warn error-chip">' + esc(errText(lifted)) + '</span>';
    return esc(S.note || def);
  }

  function ensureSel() {
    var h = S.c.home, i;
    if (!h.length) { S.sel = null; return -1; }
    i = h.indexOf(S.sel);
    if (i < 0) { i = clamp(S.selIdx, 0, h.length - 1); S.sel = h[i]; }
    S.selIdx = i;
    return i;
  }
  function setSel(id) { S.sel = id; S.selIdx = S.c.home.indexOf(id); }

  /* Membership and order operations shared by B and C. A works on slots (below). */
  function homeRemove(id) {
    var a = app(id), i = S.c.home.indexOf(id), before = snap(), h;
    if (i < 0) return false;
    if (S.c.home.length <= 1) { S.note = LAST; return false; }
    h = S.c.home.slice(); h.splice(i, 1);
    if (!write(next(h, pushRecent(S.c.recent, id)), 'Remove ' + a.name + ' from Home')) return false;
    S.removedAt[id] = i;
    S.undo.push({ label: 'Remove ' + a.name, snap: before });
    return true;
  }
  function homeAdd(id) {
    var a = app(id), before = snap(), h = S.c.home.slice(), at;
    if (h.length >= CAP) { S.note = FULL; return false; }
    at = S.removedAt.hasOwnProperty(id) ? Math.min(S.removedAt[id], h.length) : h.length;
    h.splice(at, 0, id);
    if (!write(next(h, without(S.c.recent, id)), 'Add ' + a.name + ' to Home')) return false;
    S.undo.push({ label: 'Add ' + a.name, snap: before });
    return true;
  }
  function homeMove(order, id, before) {
    var a = app(id);
    if (!write(next(order, S.c.recent.slice()), 'Move ' + a.name)) return false;
    S.undo.push({ label: 'Move ' + a.name, snap: before });
    return true;
  }
  function undoLast(arr) {
    var u = S.undo[S.undo.length - 1];
    if (!u) { S.note = 'Nothing to undo'; return false; }
    if (!write(next(u.snap.home.slice(), u.snap.recent.slice()), 'Undo ' + u.label)) return false;
    S.undo.pop();
    S.note = 'Undone: ' + u.label + '.';
    return true;
  }
  function undoLabel() { var u = S.undo[S.undo.length - 1]; return u ? u.label : ''; }
  function undoCaption() { var label = undoLabel(); return label ? 'Undo ' + label.charAt(0).toLowerCase() + label.slice(1) : 'Nothing to undo'; }
  function editStatus(hint, move) {
    if (S.err) return statusHtml('', !!move);
    if (S.note === FULL || S.note === LAST) return '<span class="warn">' + esc(S.note) + '</span>';
    if (hint === FULL || hint === LAST) return '<span class="warn">' + esc(hint) + '</span>';
    return esc(move || hint || S.note || '');
  }

  var busy = false, busyTimer = 0;
  function release() { busy = false; clearTimeout(busyTimer); S.press = null; syncIdle(); }
  function message(title, line, note) {
    push({ id: 'message', msg: 'error', content: { title: title, line: line, note: note || '', actions: [['back', 'Back']] }, f: { b: 0 } });
  }
  function perform(title, run) {
    if (busy) return;
    busy = true; busyTimer = setTimeout(release, 10000);
    run(function (err) {
      release();
      if (err) message(title, err.message || 'The TV could not open this screen.', err.detail || '');
      render(); syncRotation();
    });
  }
  function launch(id) {
    var a = app(id), c;
    if (!a || busy) return;
    if (S.c.home.indexOf(id) >= 0) { c = next(S.c.home.slice(), S.c.recent.slice()); c.lastApp = id; write(c, 'Last app'); }
    S.press = id; S.lastLaunch = a.name;
    if (isInput(a)) perform(a.name, function (done) { FrameDevice.setSource(a.input, function (err) { done(err && err.cancelled ? null : err); }); });
    else perform(a.name, function (done) { FrameDevice.launchApp(a.appId, done); });
  }
  /* Discovery runs only from the visible editor; failures list no inputs rather than guessed ports. */
  function refreshInputs() {
    var request;
    if (inputScan.loading) return;
    request = ++inputScan.request; inputScan.loading = true;
    FrameDevice.sources(function (err, list) {
      if (request !== inputScan.request) return;
      inputScan.loading = false;
      INPUTS = [];
      if (!err) (list || []).forEach(function (s) { if (s && inputPort(s.number) && INPUTS.indexOf('hdmi-' + s.number) < 0) INPUTS.push(inputApp(s.number).id); });
      norm(); render();
    });
  }
  function refreshCatalog() {
    var request, oldFocus;
    if (catalog.loading) return;
    request = ++catalog.request; catalog.loading = true; catalog.error = null;
    FrameDevice.apps(function (err, entries) {
      if (request !== catalog.request) return;
      catalog.loading = false;
      if (err) { catalog.error = err.message || 'Could not read installed apps.'; if (!catalog.loaded) ALPHA = []; render(); return; }
      oldFocus = top().id === 'apps' ? ALPHA[top().f.i] : null;
      ALPHA = [];
      entries.forEach(function (entry) {
        var id = PRIMARY.indexOf(entry.brand) >= 0 ? entry.brand : entry.appId, a;
        if (!safeId(id) || !safeId(entry.appId) || inputId(entry.appId) || ALPHA.indexOf(id) >= 0) return;
        a = app(id);
        if (!a) { a = { id: id }; APPS.push(a); }
        a.appId = entry.appId; a.brand = entry.brand || ''; a.mark = !!entry.brand;
        a.icon = safeIcon(entry.icon);
        a.name = PRIMARY.indexOf(id) >= 0 ? PRIMARY_APPS[PRIMARY.indexOf(id)].name : String(entry.name).slice(0, 160);
        ALPHA.push(id);
      });
      ALPHA.sort(function (a, b) { return app(a).name.toLowerCase().localeCompare(app(b).name.toLowerCase()); });
      catalog.loaded = true; catalog.error = null; catalog.revision++;
      if (top().id === 'apps' && oldFocus && ALPHA.indexOf(oldFocus) >= 0) top().f.i = ALPHA.indexOf(oldFocus);
      norm(); render();
    });
  }

  /* ---------- Navigation targets ---------- */
  function utils() {
    var items = ['art', 'apps', 'settings', 'inputs'];
    if (serifPreview && S.c.bg === 'photo' && (S.c.layout === 'horizon' || museumMode())) items.push('advance');
    return items;
  }
  /* prev/next run along the apps; out goes to the controls, inn comes back (or to a per-app action). */
  function axes() {
    var v = S.c.layout === 'list';
    return { prev: v ? 'up' : 'left', next: v ? 'down' : 'right', out: v ? 'right' : 'up', inn: v ? 'left' : 'down' };
  }
  function utilAction(u) {
    if (u === 'advance') advanceArtwork();
    else if (u === 'art') perform('Art Mode', FrameDevice.art);
    else if (u === 'apps') openApps();
    else if (u === 'inputs') openInputs();
    else openSettings();
  }
  function addAppsRoute() { openEditor('home'); }
  function openSettings() { push({ id: 'settings', f: { id: S.settingsFocus, head: 0 } }); }
  var GROUP_AXIS = { background: 'bg', layout: 'layout', typography: 'font', focus: 'focus', frame: 'frame', rotation: 'mode' };
  function openAppearance(group) {
    var axis = GROUP_AXIS[group];
    var action = S.detailFocus[group] || (axis ? choice(axis, S.c[axis]).action : 'samsung.home');
    push({ id: 'appearance', group: group, f: { action: action } });
  }
  function openMessage(key) { push({ id: 'message', msg: key, f: { b: 0 } }); }
  function openApps() {
    var e = { id: 'apps', mode: 'browse', top: 0, f: { zone: 'grid', i: Math.max(0, ALPHA.indexOf(S.appsFocus)), h: 0 } };
    push(e); refreshCatalog(); return e;
  }
  function openEditor(origin) {
    var i = ensureSel();
    clearSession();
    refreshCatalog(); refreshInputs();
    push({ id: 'editor', origin: origin, lifted: null, top: 0, otherReturn: { id: otherList()[0] || null, index: 0, top: 0 }, f: { zone: S.c.home.length ? 'home' : 'other', i: Math.max(0, i), part: 'name', h: 1, j: 0 } });
  }
  function openWallpaper() {
    var i = wallIndex(S.c.wall);
    S.err = null; S.wallError = null;
    push({ id: 'wallpaper', parent: top().id === 'settings' ? 'Settings' : 'Background', i: i, top: clamp(i - 2, 0, Math.max(0, WALLS.length - WALL_VISIBLE)), f: { zone: 'photo' },
      previewTimer: 0, previewDue: null, applyPending: null, failedId: null, failedApply: false, retryBundle: null });
  }
  function isSettingsDetail(t) { return t.id === 'appearance' || t.id === 'wallpaper'; }

  var V = {};

  /* ---------- Home (browse) ---------- */
  V.home = {
    key: function (t, k) {
      var f = t.f, h = S.c.home, U = utils(), x = axes(), i = ensureSel();
      if (S.c.layout === 'list') { listHomeKey(t, k, i, U); return; }
      if (f.zone === 'util') {
        f.u = clamp(f.u, 0, U.length - 1);
        if (k === x.prev && f.u > 0) f.u--;
        else if (k === x.next && f.u < U.length - 1) f.u++;
        else if (k === x.inn || k === 'back') f.zone = 'apps';
        else if (k === 'ok') { S.lastUtil = f.u; utilAction(U[f.u]); return; }
        S.lastUtil = f.u;
        return;
      }
      f.zone = 'apps';
      if (k === x.out) { f.zone = 'util'; f.u = clamp(S.lastUtil, 0, U.length - 1); }
      else if (k === 'down') openInputs();
      else if (k === 'back') openMessage('leave');
      else if (!h.length) { if (k === 'ok') addAppsRoute(); }
      else if (k === x.prev && i > 0) setSel(h[i - 1]);
      else if (k === x.next && i < h.length - 1) setSel(h[i + 1]);
      else if (k === 'ok') launch(S.sel);
    },
    point: function (t, z, i) {
      if (z === 'util') { t.f.zone = 'util'; t.f.u = i; S.lastUtil = i; }
      else if (z === 'app') { t.f.zone = 'apps'; setSel(S.c.home[i]); }
      else if (z === 'empty') t.f.zone = 'apps';
      else return;
      this.key(t, 'ok');
    }
  };
  function listHomeKey(t, k, i, U) {
    var f = t.f, h = S.c.home;
    if (f.zone === 'util') {
      f.u = clamp(f.u, 0, U.length - 1);
      if (k === 'up' && f.u > 0) f.u--;
      else if (k === 'down' && f.u < U.length - 1) f.u++;
      else if (k === 'left' || k === 'back') f.zone = 'apps';
      else if (k === 'ok') { S.lastUtil = f.u; utilAction(U[f.u]); return; }
      S.lastUtil = f.u;
      return;
    }
    f.zone = 'apps';
    if (k === 'up' && i > 0) setSel(h[i - 1]);
    else if (k === 'left') openInputs();
    else if (k === 'right') { f.zone = 'util'; f.u = clamp(S.lastUtil, 0, U.length - 1); }
    else if (k === 'down' && i < h.length - 1) setSel(h[i + 1]);
    else if (k === 'back') openMessage('leave');
    else if (k === 'ok') { if (h.length) launch(S.sel); else addAppsRoute(); }
  }

  /* ---------- Wallpaper child: focus previews, activation applies ---------- */
  function cancelWallpaperTimer(t) {
    clearTimeout(t.previewTimer); t.previewTimer = 0; t.previewDue = null;
  }
  function failWallpaper(t, id, apply, bundle) {
    t.applyPending = null; t.failedId = id; t.failedApply = apply; t.retryBundle = bundle || null;
    restoreLook();
    if (!bundle) S.wallError = id;
  }
  function applyWallpaper(t, prepared) {
    var w = WALLS[t.i], c, bundle = prepared || S.previewBundle;
    if (!prepared && (S.wallPending || t.previewDue || S.wallShown !== w.id || S.wallError)) {
      t.applyPending = w.id;
      if (t.previewDue || S.wallPending !== w.id) { cancelWallpaperTimer(t); loadWallpaperPreview(t); }
      return;
    }
    t.applyPending = null;
    if (w.id === S.c.wall) { S.err = null; t.failedId = null; t.failedApply = false; t.retryBundle = null; return; }
    if (!bundle || bundle.key !== bundleKey({ wall: w.id, material: S.c.material })) { t.applyPending = w.id; loadWallpaperPreview(t); return; }
    c = next(S.c.home.slice(), S.c.recent.slice()); c.wall = w.id;
    if (!write(c, 'Wallpaper ' + w.name)) { failWallpaper(t, w.id, true, bundle); return; }
    installBundle(bundle, c); committedBundle = bundle; S.previewBundle = null;
    t.failedId = null; t.failedApply = false; t.retryBundle = null;
  }
  function loadWallpaperPreview(t) {
    var id = WALLS[t.i].id;
    cancelWallpaperTimer(t);
    showWall(id, function (ok) {
      if (top() !== t || WALLS[t.i].id !== id) return;
      if (!ok) failWallpaper(t, id, t.applyPending === id, null);
      else if (t.applyPending === id) applyWallpaper(t);
      render(); syncRotation();
    });
  }
  function previewWallpaper(t, index, apply, immediate) {
    var id, target;
    cancelWallpaperTimer(t); cancelLook();
    t.i = index; t.f.zone = 'photo'; id = WALLS[index].id;
    t.applyPending = apply ? id : null; t.failedId = null; t.failedApply = false; t.retryBundle = null;
    S.err = null; S.wallError = null;
    if (id === S.c.wall && committedBundle) {
      installBundle(committedBundle, S.c, true); S.previewBundle = null;
      if (apply) applyWallpaper(t);
      return;
    }
    if (S.wallShown === id && S.previewBundle && S.previewBundle.key === bundleKey({ wall: id, material: S.c.material })) {
      if (apply) applyWallpaper(t);
      return;
    }
    if (apply || immediate) { loadWallpaperPreview(t); return; }
    target = lookOf(S.c); target.wall = id;
    S.pending = { patch: { wall: id }, target: target, row: 'bg', preview: true, transient: false, deferred: true };
    t.previewDue = id;
    t.previewTimer = setTimeout(function () { if (top() === t && WALLS[t.i].id === id) loadWallpaperPreview(t); }, WALL_DELAY);
  }
  function retryWallpaper(t) {
    var apply = t.failedApply, bundle = t.retryBundle;
    t.f.zone = 'photo';
    if (bundle && apply) applyWallpaper(t, bundle);
    else previewWallpaper(t, t.i, apply, true);
  }
  function closeWallpaper(t) {
    cancelWallpaperTimer(t); t.applyPending = null; S.err = null; pop(); restoreLook();
    if (top().id === 'appearance' && top().group === 'background') detailFocus(top(), { action: 'background.wallpaper' }, 0);
  }
  V.wallpaper = {
    norm: function (t) {
      t.i = clamp(t.i, 0, WALLS.length - 1);
      if (t.f.zone === 'retry' && !t.failedId) t.f.zone = 'photo';
      if (t.i < t.top) t.top = t.i;
      if (t.i >= t.top + WALL_VISIBLE) t.top = t.i - WALL_VISIBLE + 1;
      t.top = clamp(t.top, 0, Math.max(0, WALLS.length - WALL_VISIBLE));
    },
    key: function (t, k) {
      if (k === 'back') { closeWallpaper(t); return; }
      if (t.f.zone === 'back') {
        if (k === 'ok') closeWallpaper(t);
        else if (k === 'down' || k === 'right') t.f.zone = 'photo';
        return;
      }
      if (t.f.zone === 'retry') {
        if (k === 'ok') retryWallpaper(t);
        else if (k === 'up' || k === 'left') t.f.zone = 'photo';
        return;
      }
      if (k === 'left' || k === 'up' && t.i === 0) { t.f.zone = 'back'; t.applyPending = null; }
      else if (k === 'up' && t.i > 0) previewWallpaper(t, t.i - 1, false);
      else if (k === 'down' && t.i < WALLS.length - 1) previewWallpaper(t, t.i + 1, false);
      else if ((k === 'right' || k === 'down') && t.failedId) t.f.zone = 'retry';
      else if (k === 'ok') { if (t.retryBundle) applyWallpaper(t, t.retryBundle); else applyWallpaper(t); }
    },
    point: function (t, z, i) {
      if (z === 'wall-back') closeWallpaper(t);
      else if (z === 'wall-retry') retryWallpaper(t);
      else if (z === 'wall-choice' && i >= 0 && i < WALLS.length) {
        if (i === t.i) { t.f.zone = 'photo'; this.key(t, 'ok'); }
        else previewWallpaper(t, i, true);
      }
    }
  };

  /* ---------- Installed apps ---------- */
  function appsItems() { return catalog.error ? [] : ALPHA; }
  function appsHead() { return catalog.error ? [['retry', 'Try again', '', '']] : [['editor', 'Apps on Home', '', 'home']]; }
  V.apps = {
    sheet: true,
    norm: function (t) {
      var n = appsItems().length;
      t.f.i = clamp(t.f.i, 0, Math.max(0, n - 1));
      if (!n) t.f.zone = 'head';
    },
    key: function (t, k) {
      var f = t.f, items = appsItems(), n = items.length, col = f.i % COLS, row = Math.floor(f.i / COLS);
      if (k === 'back') { pop(); return; }
      if (f.zone === 'head') {
        if (k === 'down' && n) f.zone = 'grid';
        else if (k === 'ok') { if (catalog.error) refreshCatalog(); else openEditor('apps'); }
        return;
      }
      if (k === 'left' && col > 0) f.i--;
      else if (k === 'right' && col < COLS - 1 && f.i < n - 1) f.i++;
      else if (k === 'down' && row < Math.ceil(n / COLS) - 1) f.i = Math.min(f.i + COLS, n - 1);
      else if (k === 'up') { if (row > 0) f.i -= COLS; else f.zone = 'head'; }
      else if (k === 'ok' && n) launch(items[f.i]);
      S.appsFocus = items[f.i] || null;
    },
    point: function (t, z, i) { if (z === 'grid') { t.f.zone = 'grid'; t.f.i = i; } else if (z === 'head') t.f.zone = 'head'; else return; this.key(t, 'ok'); }
  };

  /* ---------- B: two-zone Home editor ---------- */
  function otherGroups() {
    var rec = S.c.recent.filter(function (id) { return !onHome(id) && app(id); });
    function addable(id) { return !onHome(id) && rec.indexOf(id) < 0; }
    return { recent: rec, rest: ALPHA.filter(addable), inputs: INPUTS.filter(addable) };
  }
  function otherList() { var o = otherGroups(); return o.recent.concat(o.rest, o.inputs); }
  /* Row positions for the addable list. A section heading precedes Recently removed, Inputs, and other apps when recent apps exist. */
  function otherLayout() {
    var o = otherGroups(), out = { entries: [], ys: [], headed: [], height: 0 }, y = 0;
    [['sep-recent', 'Recently removed', o.recent, true], ['sep-rest', 'Other installed apps', o.rest, o.recent.length > 0], ['sep-inputs', 'Inputs', o.inputs, true]].forEach(function (g) {
      if (!g[2].length) return;
      if (g[3]) { out.entries.push({ key: g[0], sep: g[1], y: y }); y += ED_SEP; }
      g[2].forEach(function (id, k) { out.entries.push({ key: id, id: id, y: y }); out.ys.push(y); out.headed.push(g[3] && k === 0); y += ED_ROW; });
    });
    out.height = y;
    return out;
  }
  function editorCut() { return 5; }
  function editorHomeY(i) { return i * ED_ROW + (i >= editorCut() ? 24 : 0); }
  function editorOtherY(j) { return otherLayout().ys[j] || 0; }
  function rememberOther(t) {
    var list = otherList();
    t.otherReturn = { id: list[t.f.j] || null, index: t.f.j, top: t.top };
  }
  function returnOther(t) {
    var list = otherList(), memory = t.otherReturn, i = memory ? list.indexOf(memory.id) : -1;
    t.f.zone = 'other';
    t.f.j = i >= 0 ? i : clamp(memory ? memory.index : 0, 0, Math.max(0, list.length - 1));
    if (memory) t.top = memory.top;
  }
  function nearestHome(t, count) {
    var target = editorOtherY(t.f.j) - t.top + 36, best = 0, distance = Infinity, i, d;
    for (i = 0; i < count; i++) {
      d = Math.abs(editorHomeY(i) + 36 - target);
      if (d < distance) { best = i; distance = d; }
    }
    return best;
  }
  V.editor = {
    sheet: true,
    norm: function (t) {
      var f = t.f, nh = (t.lifted ? t.lifted.order : S.c.home).length, no = otherList().length;
      f.i = clamp(f.i, 0, Math.max(0, nh - 1));
      f.j = clamp(f.j, 0, Math.max(0, no - 1));
      if (f.zone === 'home' && !nh) f.zone = no ? 'other' : 'head';
      if (f.zone === 'other' && !no) f.zone = nh ? 'home' : 'head';
    },
    key: function (t, k) {
      var f = t.f, H = t.lifted ? t.lifted.order : S.c.home, O = otherList(), nh = H.length, no = O.length, d, tmp;
      if (t.lifted) {
        d = k === 'up' ? -1 : k === 'down' ? 1 : 0;
        if (d && f.i + d >= 0 && f.i + d < nh) { tmp = H[f.i + d]; H[f.i + d] = H[f.i]; H[f.i] = tmp; f.i += d; S.err = null; }
        else if (k === 'ok') editorPlace(t);
        else if (k === 'back') { f.i = t.lifted.from; t.lifted = null; S.err = null; }
        return;
      }
      if (k === 'back') { closeEditor(t); return; }
      if (f.zone === 'head') {
        if (k === 'left' && f.h > 0) f.h--;
        else if (k === 'right' && f.h < 1) f.h++;
        else if (k === 'down') { if (no) returnOther(t); else if (nh) f.zone = 'home'; }
        else if (k === 'ok') { begin(); if (f.h === 0) undoLast(null); else closeEditor(t); }
      } else if (f.zone === 'home') {
        if (k === 'up') { if (f.i > 0) f.i--; else f.zone = 'head'; }
        else if (k === 'down') { if (f.i < nh - 1) f.i++; }
        else if (k === 'right') { if (f.part === 'name') f.part = 'remove'; else if (no) returnOther(t); }
        else if (k === 'left') { if (f.part === 'remove') f.part = 'name'; }
        else if (k === 'ok') {
          begin();
          if (f.part === 'name') t.lifted = { id: H[f.i], from: f.i, order: H.slice(), snap: snap() };
          else editorRemove(t, H[f.i]);
        }
      } else {
        if (k === 'up') { if (f.j > 0) { f.j--; rememberOther(t); } else f.zone = 'head'; }
        else if (k === 'down') { if (f.j < no - 1) { f.j++; rememberOther(t); } }
        else if (k === 'left') { if (nh) { rememberOther(t); f.i = nearestHome(t, nh); f.zone = 'home'; f.part = 'name'; } }
        else if (k === 'ok') { begin(); editorAdd(t, O[f.j]); }
      }
    },
    point: function (t, z, i) {
      if (t.lifted) { if (z === 'name' && i === t.f.i) this.key(t, 'ok'); return; }
      if (z === 'name' || z === 'remove') { t.f.zone = 'home'; t.f.i = i; t.f.part = z; }
      else if (z === 'other') { t.f.zone = 'other'; t.f.j = i; rememberOther(t); }
      else if (z === 'head') { t.f.zone = 'head'; t.f.h = i; }
      else return;
      this.key(t, 'ok');
    }
  };
  /* Focus follows the app between zones, so a repeated OK toggles the same app. */
  function editorRemove(t, id) {
    if (!homeRemove(id)) return;
    t.f.zone = 'other'; t.f.j = otherList().indexOf(id);
    S.note = app(id).name + ' is in Recently removed. OK puts it back.';
  }
  function editorAdd(t, id) {
    rememberOther(t);
    if (!homeAdd(id)) return;
    var remaining = otherList(), at = clamp(t.otherReturn.index, 0, Math.max(0, remaining.length - 1));
    t.otherReturn.id = remaining[at] || null; t.otherReturn.index = at;
    t.f.zone = 'home'; t.f.i = S.c.home.indexOf(id); t.f.part = 'remove';
    S.note = app(id).name + ' is on Home, position ' + (t.f.i + 1) + '.';
  }
  function editorPlace(t) {
    var L = t.lifted;
    begin();
    if (same(L.order, S.c.home)) { t.lifted = null; return; }
    if (!homeMove(L.order.slice(), L.id, L.snap)) return;
    t.lifted = null;
    S.note = app(L.id).name + ' moved to position ' + (t.f.i + 1) + '.';
  }
  function closeEditor() { clearSession(); pop(); }

  /* ---------- Settings, Layout and messages ---------- */
  function mode() { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === S.c.mode) return MODES[i]; return MODES[0]; }
  // Keep the physical order independent of the current look. Only eligibility changes.
  var SETTINGS_HEAD = [
    { key: 'editor', label: 'Apps on Home', icon: 'apps', action: 'settings.editor' },
    { key: 'samsung', label: 'Samsung', icon: 'tv', action: 'settings.group.samsung' },
    { key: 'done', label: 'Back to Home', icon: 'home', action: 'settings.done' }
  ];
  var SETTINGS_ROWS = [
    { key: 'layout', axis: 'layout', group: 'layout' },
    { key: 'apps', axis: 'apps', group: 'layout' },
    { key: 'title', axis: 'title', group: 'layout' },
    { key: 'controls', axis: 'controls', group: 'layout' },
    { key: 'typography', axis: 'font', group: 'typography' },
    { key: 'focus', axis: 'focus', group: 'focus' },
    { key: 'material', axis: 'material', group: 'focus' },
    { key: 'background', axis: 'bg', group: 'background', values: ['photo', 'light', 'dark'] },
    { key: 'wall', axis: 'wall', group: 'wallpaper', values: WALLS.map(function (w) { return w.id; }) },
    { key: 'rotation', axis: 'mode', group: 'rotation', values: MODES.map(function (m) { return m.id; }) },
    { key: 'frame', axis: 'frame', group: 'frame' },
    { key: 'border', axis: 'border', group: 'frame' },
    { key: 'idle', axis: 'idle', group: 'frame' },
    { key: 'brightness', axis: 'brightness', group: 'frame' }
  ];
  // Lighting and its tone are gallery (exhibition) treatments, so they only appear in the Serif build.
  if (serifPreview) SETTINGS_ROWS.splice(settingsIndex(SETTINGS_ROWS, 'border') + 1, 0,
    { key: 'light', axis: 'light', group: 'frame' }, { key: 'warmth', axis: 'warmth', group: 'frame' });
  function settingEnabled(axis) {
    if (axis === 'light') return S.c.bg === 'photo';
    if (axis === 'warmth') return S.c.bg === 'photo' && S.c.light !== 'off';
    if (axis === 'apps') return S.c.layout !== 'horizon';
    if (axis === 'title') return S.c.layout === 'horizon';
    if (axis === 'material') return materialApplies();
    if (axis === 'border') return serifPreview || S.c.frame !== 'off';
    if (axis === 'brightness') return S.c.bg === 'photo' && S.c.idle !== 'off';
    if (axis === 'wall' || axis === 'mode' || axis === 'idle') return S.c.bg === 'photo';
    return true;
  }
  function settingsIndex(rows, id) {
    for (var i = 0; i < rows.length; i++) if (rows[i].key === id) return i;
    return -1;
  }
  function settingValue(row) {
    var pending = S.pending && S.pending.quick;
    return pending && S.pending.target[row.axis] !== undefined ? S.pending.target[row.axis] : S.c[row.axis];
  }
  function settingNote(axis) {
    if (axis === 'layout') return S.c.layout === 'horizon' ? 'Horizon shows icons and the selected app’s name.' : 'Choose Horizon to position the app name.';
    if (axis === 'bg' && S.c.bg !== 'photo') return 'Choose Photo for wallpapers, rotation and idle dimming.';
    if (axis === 'focus' && !materialApplies()) {
      if (S.c.bg !== 'photo') return 'Materials need a Photo background.';
      return S.c.layout === 'horizon' ? 'Materials are available in Dock and List.' : 'Choose Glass to use a material in List.';
    }
    if (!serifPreview && axis === 'frame' && S.c.frame === 'off') return 'Choose Slim or Wide to set the frame colour.';
    if (axis === 'idle' && S.c.idle === 'off') return 'Set a timer to adjust idle brightness.';
    if (axis === 'light' && S.c.bg !== 'photo') return 'Choose Photo to light the artwork.';
    if (axis === 'warmth' && !settingEnabled('warmth')) return S.c.bg !== 'photo' ? 'Choose Photo to light the artwork.' : 'Turn Lighting on to set its tone.';
    return '';
  }
  function adjustSetting(row, delta) {
    var values = row.values || LOOK_VALUES[row.axis], patch = {}, value;
    value = values[(values.indexOf(settingValue(row)) + delta + values.length) % values.length];
    if (row.axis === 'mode') {
      applyRotation(value);
      if (!S.lookError) S.detailFocus.rotation = choice('mode', value).action;
      return;
    }
    // Keep consecutive adjustments together if a font or photo is still loading.
    if (S.pending && S.pending.quick) {
      Object.keys(S.pending.patch).forEach(function (key) { patch[key] = S.pending.patch[key]; });
    }
    patch[row.axis] = value;
    setLook(patch, { row: row.axis, quick: true });
  }
  function settingsOk(row) {
    var error = S.lookError, last;
    if (S.pending) return;
    if (error) {
      if (error.row === 'mode') applyRotation(error.patch.mode);
      else setLook(error.patch, { row: error.row, quick: true });
      return;
    }
    if (row.key === 'editor') openEditor('settings');
    else if (row.key === 'samsung') openAppearance('samsung');
    else if (row.axis === 'wall') openWallpaper();
    else {
      // Open the matching row, even after visiting another option in the same panel.
      last = S.detailFocus[row.group];
      if (!last || last.indexOf(choicePrefix(row.axis)) !== 0) S.detailFocus[row.group] = choice(row.axis, S.c[row.axis]).action;
      openAppearance(row.group);
      if (row.axis === 'mode') top().fromSettings = true;
    }
  }
  V.settings = {
    sheet: true,
    norm: function (t) {
      var head = settingsIndex(SETTINGS_HEAD, t.f.id), row = SETTINGS_ROWS[settingsIndex(SETTINGS_ROWS, t.f.id)];
      if (head >= 0) { t.f.head = head; return; }
      // A full options panel can disable its originating row.
      if (!row) t.f.id = 'layout';
      else if (!settingEnabled(row.axis)) {
        if (row.axis === 'brightness' && S.c.bg === 'photo') t.f.id = 'idle';
        else if (row.axis === 'wall' || row.axis === 'mode' || row.axis === 'idle' || row.axis === 'brightness') t.f.id = 'background';
        else t.f.id = row.group;
      }
      S.settingsFocus = t.f.id;
    },
    key: function (t, k) {
      var f = t.f, i = settingsIndex(SETTINGS_ROWS, f.id), inHead = i < 0, step;
      if (k === 'back' || (k === 'ok' && f.id === 'done')) { detailBack(); return; }
      if (k === 'ok') { settingsOk(inHead ? SETTINGS_HEAD[f.head] : SETTINGS_ROWS[i]); return; }
      if (k === 'left' || k === 'right') {
        step = k === 'left' ? -1 : 1;
        if (!inHead) { adjustSetting(SETTINGS_ROWS[i], step); return; }
        f.id = SETTINGS_HEAD[clamp(f.head + step, 0, SETTINGS_HEAD.length - 1)].key;
      } else if (k === 'up' || k === 'down') {
        if (inHead && k === 'up') return;
        step = k === 'up' ? -1 : 1;
        do { i += step; } while (SETTINGS_ROWS[i] && !settingEnabled(SETTINGS_ROWS[i].axis));
        if (i < 0) f.id = SETTINGS_HEAD[f.head].key;
        else if (SETTINGS_ROWS[i]) f.id = SETTINGS_ROWS[i].key;
      }
      S.err = null; S.lookError = null;
    },
    point: function (t, z, i, id) {
      var row = SETTINGS_ROWS[settingsIndex(SETTINGS_ROWS, id)];
      if (z === 'head') {
        if (settingsIndex(SETTINGS_HEAD, id) < 0) return;
      } else if ((z !== 'row' && z !== 'step') || !row || !settingEnabled(row.axis)) return;
      if (t.f.id !== id) { S.err = null; S.lookError = null; }
      t.f.id = id;
      this.norm(t);
      this.key(t, z === 'step' ? (i < 0 ? 'left' : 'right') : 'ok');
    }
  };
  var DETAIL_NAMES = { background: 'Background', layout: 'Layout', frame: 'Frame and idle', typography: 'Typography', focus: 'Focus', rotation: 'Rotation', samsung: 'Samsung', inputs: 'Inputs', device: 'Device type' };
  function choicePrefix(axis) { return axis === 'mode' ? 'rotation.' : 'choice.' + axis + '.'; }
  function choice(axis, value, disabled) {
    return { action: choicePrefix(axis) + value, axis: axis, value: value, disabled: !!disabled,
      label: axis === 'brightness' ? value + '%' : axis === 'font' ? FONTS[value].name : axis === 'mode' ? MODES.filter(function (m) { return m.id === value; })[0].name : value === 'both' ? 'Both' : VALUE_NAMES[value] };
  }
  function detailSections(t) {
    var flat = S.c.bg !== 'photo', inactive = !settingEnabled('material');
    function options(axis, values, disabled) { return values.map(function (value) { return choice(axis, value, disabled); }); }
    /* One row per port: OK switches; Right reaches its Device button. */
    if (t.group === 'inputs') return t.inputs.length ? t.inputs.map(function (input, k) {
      var named = portDevice(input.number)[1], state = input.active ? 'Active' : input.connected ? 'Connected' : 'Disconnected';
      return { id: 'inputs', title: '', horizontal: true, reason: k === t.inputs.length - 1 ? 'A disconnected input may have a sleeping device.' : '', items: [
        { action: 'input.' + input.number, label: portName(input.number), mark: portDevice(input.number)[2], description: named ? input.name + ' · ' + state : state },
        { action: 'inputs.device.' + input.number, label: 'Device', aria: 'Choose the device on ' + input.name, compact: true }] };
    }) : [{ id: 'inputs', title: '', items: [{ action: 'inputs.retry', label: t.loading ? 'Loading inputs…' : 'Try again', disabled: t.loading }],
      reason: t.inputError || (!t.loading ? 'No HDMI inputs were reported by this TV.' : '') }];
    if (t.group === 'device') return [{ id: 'device', title: '', items: DEVICE_TYPES.map(function (d) {
      return { action: 'device.' + d[0], label: d[1] || 'HDMI ' + t.port, mark: d[2], checked: portDevice(t.port)[0] === d[0] };
    }) }];
    if (t.group === 'background') return [
      { id: 'bg', title: 'Background type', items: options('bg', ['photo', 'light', 'dark']) },
      { id: 'wall', title: 'Wallpaper', items: [{ action: 'background.wallpaper', label: displayedName(S.c.wall), thumbnail: true, disabled: flat }] },
      { id: 'rotation', title: 'Rotation', items: [{ action: 'background.rotation', label: mode().name, disabled: flat }], reason: flat ? 'Choose Photo to use wallpaper and rotation.' : '' }
    ];
    if (t.group === 'frame') return [
      { id: 'frame', title: 'Inset', horizontal: true, items: options('frame', LOOK_VALUES.frame) },
      { id: 'border', title: 'Frame colour', horizontal: true, items: options('border', LOOK_VALUES.border, !settingEnabled('border')) }
    ].concat(serifPreview ? [
      { id: 'light', title: 'Lighting', horizontal: true, items: options('light', LOOK_VALUES.light, !settingEnabled('light')),
        reason: settingEnabled('light') ? 'When the screen rests, a gallery spotlight and a 3D mount light the artwork. The clock view stays flat.' : 'Choose Photo to light the artwork.' },
      { id: 'warmth', title: 'Light tone', horizontal: true, items: options('warmth', LOOK_VALUES.warmth, !settingEnabled('warmth')),
        reason: settingEnabled('warmth') ? 'Neutral white, warm tungsten or cool daylight for the spotlight.' : S.c.bg !== 'photo' ? 'Choose Photo to light the artwork.' : 'Turn Lighting on to set its tone.' }
    ] : []).concat([
      { id: 'idle', title: 'Hide controls after', horizontal: true, items: options('idle', LOOK_VALUES.idle, flat) },
      { id: 'brightness', title: 'Idle brightness', horizontal: true, items: options('brightness', LOOK_VALUES.brightness, !settingEnabled('brightness')),
        reason: flat ? 'Choose Photo to hide controls when idle.' : S.c.idle === 'off' ? 'Set a timer to dim the artwork.' : 'Only the artwork and frame dim. Press a direction or OK to wake Home.' }
    ]);
    if (t.group === 'layout') return [
      { id: 'layout', title: 'Layout', horizontal: true, items: options('layout', LOOK_VALUES.layout) },
      { id: 'apps', title: 'App display', horizontal: true, items: options('apps', ['text', 'icons', 'both'], !settingEnabled('apps')) },
      { id: 'title', title: 'App name', horizontal: true, items: options('title', LOOK_VALUES.title, !settingEnabled('title')) },
      { id: 'controls', title: 'Home controls', horizontal: true, items: options('controls', ['text', 'icons', 'both']) }
    ];
    if (t.group === 'typography') return [{ id: 'font', title: '', items: options('font', LOOK_VALUES.font) }];
    if (t.group === 'focus') return [
      { id: 'focus', title: 'Focus style', horizontal: true, items: options('focus', LOOK_VALUES.focus) },
      { id: 'material', title: 'Material', horizontal: true, items: options('material', ['soft', 'frost', 'tint'], inactive),
        reason: inactive ? flat ? 'Materials are available with a Photo background.' : 'Materials apply to Dock or List with Glass focus.' : '' }
    ];
    if (t.group === 'rotation') return [{ id: 'mode', title: '', items: options('mode', MODES.map(function (m) { return m.id; }), flat),
      reason: flat ? 'Choose Photo in Background to use rotation.' : 'Changes appear when you return to Home.' }];
    return [{ id: 'samsung', title: '', items: [
      { action: 'samsung.home', label: 'Samsung Home', description: 'Open Samsung’s Home screen' },
      { action: 'samsung.settings', label: 'TV settings', description: 'Picture, sound and network settings' },
      { action: 'samsung.inputs', label: 'Inputs', description: 'Choose an HDMI input' }
    ] }];
  }
  function detailRows(t) {
    var rows = [[{ action: 'settings.back', label: parentName(t) }]];
    detailSections(t).forEach(function (section) {
      var enabled = section.items.filter(function (item) { return !item.disabled; });
      if (section.horizontal && enabled.length) rows.push(enabled);
      else enabled.forEach(function (item) { rows.push([item]); });
    });
    if (S.lookError) rows.push([{ action: 'settings.retry', label: 'Try again' }]);
    return rows;
  }
  function detailLocation(t) {
    var rows = detailRows(t), row = 0, column = 0;
    rows.forEach(function (items, r) { items.forEach(function (item, c) { if (item.action === t.f.action) { row = r; column = c; } }); });
    return { rows: rows, row: row, column: column, item: rows[row][column] };
  }
  function detailFocus(t, item, column) {
    t.f.action = item.action;
    if (item.action !== 'settings.back') S.detailFocus[t.group] = item.action;
    if (column !== undefined) t.f.column = column;
    if (item.axis) S.appearanceFocus = item.axis;
  }
  function applyRotation(value) {
    var c;
    if (S.c.bg !== 'photo') return;
    S.err = null; S.lookError = null;
    if (value === S.c.mode) return;
    c = next(S.c.home.slice(), S.c.recent.slice()); c.mode = value;
    if ((/^met[1235]?$/.test(value)) && !wall(c.wall).met) {
      setLook({ wall: metWorks[0].id }, { row: 'mode', rotation: value });
      return;
    }
    if (!write(c, 'Wallpaper rotation')) S.lookError = { type: 'save', patch: { mode: value }, row: 'mode', transient: false };
  }
  function loadInputs(t) {
    var opening = !t.inputs.length;
    t.loading = true; t.inputError = null;
    FrameDevice.sources(function (err, list) {
      if (top() !== t) return;
      t.loading = false; t.inputs = list || []; t.inputError = err ? err.message : null;
      // Only Back is available during discovery. Restore the port when results arrive.
      if (opening) {
        t.f.action = (S.detailFocus.inputs || 'inputs.retry').replace('inputs.device.', 'input.');
        t.f.column = 0;
      }
      after();
    });
  }
  function openInputs() {
    var fromHome = top().id === 'home';
    openAppearance('inputs'); var t = top();
    t.fromHome = fromHome; t.inputs = []; loadInputs(t);
  }
  function openDevice(port) { push({ id: 'appearance', group: 'device', port: port, f: { action: 'device.' + portDevice(port)[0] } }); }
  function setDevice(port, type) {
    var c, devices = {}, key = String(port);
    S.err = null; S.lookError = null;
    if (portDevice(port)[0] === type) return;
    Object.keys(DEVICES).forEach(function (k) { devices[k] = DEVICES[k]; });
    if (type === 'hdmi') delete devices[key]; else devices[key] = type;
    c = next(S.c.home.slice(), S.c.recent.slice()); c.devices = devices;
    if (!write(c, 'Input device')) { S.lookError = { type: 'save', patch: {}, row: 'device', device: { port: port, type: type } }; return; }
    DEVICES = devices;
    APPS.forEach(function (a) { if (isInput(a)) labelInput(a); });
    catalog.revision++;
  }
  function parentName(t) { return t.group === 'rotation' ? (t.fromSettings ? 'Settings' : 'Background') : t.group === 'inputs' ? (t.fromHome ? 'Home' : 'Samsung') : t.group === 'device' ? 'Inputs' : 'Settings'; }
  function detailBack() { cancelLook(); S.err = null; pop(); FrameDevice.cancelSource(); }
  function detailOk(t, item) {
    var patch = {}, error = S.lookError;
    if (item.action === 'settings.back') { detailBack(); return; }
    if (item.disabled || S.pending) return;
    if (item.action === 'settings.retry') {
      if (error && error.device) { setDevice(error.device.port, error.device.type); return; }
      if (error && error.patch[error.row] !== undefined) detailFocus(t, choice(error.row, error.patch[error.row]), 0);
      if (error && error.row === 'mode') applyRotation(error.patch.mode);
      else if (error) setLook(error.patch, { row: error.row });
    } else if (item.axis === 'mode') applyRotation(item.value);
    else if (item.axis) { patch[item.axis] = item.value; setLook(patch, { row: item.axis }); }
    else if (item.action === 'background.wallpaper') openWallpaper();
    else if (item.action === 'background.rotation') openAppearance('rotation');
    else if (item.action === 'samsung.home') perform('Samsung Home', FrameDevice.home);
    else if (item.action === 'samsung.settings') perform('TV settings', FrameDevice.settings);
    else if (item.action === 'samsung.inputs') openInputs();
    else if (item.action === 'inputs.retry') loadInputs(t);
    else if (item.action.indexOf('inputs.device.') === 0) openDevice(Number(item.action.slice(14)));
    else if (item.action.indexOf('device.') === 0) setDevice(t.port, item.action.slice(7));
    else if (item.action.indexOf('input.') === 0) perform(item.label, function (done) {
      FrameDevice.setSource(Number(item.action.slice(6)), function (err) {
        t.refreshInputs = true;
        done(top() === t && !document.hidden && !(err && err.cancelled) ? err : null);
      });
    });
  }
  V.appearance = {
    norm: function (t) {
      var rows = detailRows(t), exists = false, applied = null;
      var axis = GROUP_AXIS[t.group];
      rows.forEach(function (items) { items.forEach(function (item) {
        if (item.action === t.f.action) exists = true;
        if (axis && item.axis === axis && item.value === S.c[axis]) applied = item;
      }); });
      if (!exists) detailFocus(t, applied || (rows[1] || rows[0])[0], 0);
      if (t.f.column === undefined) t.f.column = detailLocation(t).column;
    },
    key: function (t, k) {
      var at = detailLocation(t), row = at.row, column = at.column;
      if (k === 'back') { detailBack(); return; }
      if (k === 'ok') { detailOk(t, at.item); return; }
      if (k === 'up' || k === 'down') {
        row = clamp(row + (k === 'up' ? -1 : 1), 0, at.rows.length - 1);
        column = Math.min(t.f.column || 0, at.rows[row].length - 1);
        detailFocus(t, at.rows[row][column]);
      } else if (k === 'left' || k === 'right') {
        column = clamp(column + (k === 'left' ? -1 : 1), 0, at.rows[row].length - 1);
        detailFocus(t, at.rows[row][column], column);
      }
    },
    point: function (t, z, i, action) {
      if (z !== 'detail') return;
      detailRows(t).some(function (items) { return items.some(function (item, column) {
        if (item.action !== action) return false;
        detailFocus(t, item, column); detailOk(t, item); return true;
      }); });
    }
  };
  function messageContent(t) { return t.content || MSG[t.msg]; }
  V.message = {
    sheet: true,
    key: function (t, k) {
      var A = messageContent(t).actions, a;
      if (k === 'left') t.f.b = Math.max(0, t.f.b - 1);
      else if (k === 'right') t.f.b = Math.min(A.length - 1, t.f.b + 1);
      else if (k === 'back') pop();
      else if (k === 'ok') { a = A[t.f.b][0]; pop(); if (a === 'samsung') perform('Samsung Home', FrameDevice.home); }
    },
    point: function (t, z, i) { if (z === 'act') { t.f.b = i; this.key(t, 'ok'); } }
  };

  /* ---------- Dispatch ---------- */
  function norm() { var t = top(), v = V[t.id]; if (v.norm) v.norm(t); }
  function press(k) {
    if (wakeHome()) return;
    norm();
    var t = top();
    var oldZone = t.id === 'home' && t.f.zone;
    V[t.id].key(t, k);
    // A direction within Horizon only moves focus. Leave the full-screen art,
    // clock, sheets and rotation deadline untouched.
    if (serifPreview && oldZone && top() === t && S.c.layout === 'horizon' &&
        !S.err && !S.pending && !S.lookError && k !== 'ok' && k !== 'back') {
      var hs = homeState(t);
      if (oldZone === 'util' || hs.zone === 'util') renderUtils(hs);
      if (oldZone !== 'util' || hs.zone !== 'util') renderHorizon(hs);
      syncIdle();
      return;
    }
    norm();
    render();
    syncRotation();
  }

  /* ---------- Rendering ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), homeEl = $('home'), caption = $('caption'), utilsEl = $('utils');
  var horizonRow = $('horizonRow'), horizonFocus = $('horizonFocus'), horizonName = $('horizonName');
  var utilFocusLabel = $('utilFocusLabel'), utilFocusKey = '', appFocusName = $('appFocusName');
  var dock = $('dock'), shelf = $('shelf'), track = $('track'), plate = $('plate'), matScrim = $('matScrim'), dockEmpty = $('dockEmpty');
  var cueL = $('cueL'), cueR = $('cueR'), dockAction = $('dockAction');
  var focusStatus = $('focusStatus'), sceneEl = $('scene'), appearanceEl = $('appearance'), appearanceRows = $('appearanceRows'), appearanceDesc = $('appearanceDesc');
  var appearanceBack = $('appearanceBack'), appearanceTitle = $('appearanceTitle'), appearanceStatus = $('appearanceStatus');
  var phScene = $('phScene'), phPlate = $('phPlate'), phField = $('phField'), phList = $('phList'), phRows = $('phRows'), phAction = $('phAction'), phEmpty = $('phEmpty');
  var phPlates = [phPlate, $('phPlateAlt')], phFields = [phField, $('phFieldAlt')], photoPlateIndex = 0, photoPlateKey = null;
  var utPlates = [$('utLens'), $('utLensAlt')], utFields = [$('utField'), $('utFieldAlt')], utPlateIndex = 0, utPlateKey = null;
  var photoMode = null, photoTransitionToken = 0;
  var sheetEl = $('sheet'), sheetView = $('sheetView'), previewCaption = $('previewCaption');
  var IMG = { photo: $('photo'), mat: $('matImg'), bg: $('sheetBg'), field: $('phFieldImg'), fieldAlt: $('phFieldImgAlt'), utility: $('utFieldImg'), utilityAlt: $('utFieldImgAlt') };
  var sheetKey = '', slotEls = {}, dockEdgeFrame = 0, dockEdgeUntil = 0, dockAnchorCenter = 960;
  var appliedPalette = null, appliedPhoto = null, appliedFont = null, appliedFontMetrics = null;

  /* Curated locked palettes keep the existing rendering path exactly. */
  function applyAdaptiveInk(palette) {
    var active = S.c.bg === 'photo' && palette && !palette.locked && palette.light && palette.tl && palette.tr && palette.br;
    if (appliedPalette === palette && appliedPhoto === (S.c.bg === 'photo')) return !!active;
    appliedPalette = palette; appliedPhoto = S.c.bg === 'photo';
    ['tl', 'tr', 'br'].forEach(function (zone) {
      var r = active ? palette[zone] : null;
      var values = r ? { ink: r.ink, 'clock-ink': r.clockInk || r.ink, 'rest-ink': r.restInk, 'peer-ink': r.peerInk, rest: r.restAlpha, peer: r.peerAlpha, under: r.halo, shadow: r.shadow } : {};
      ['ink', 'clock-ink', 'rest-ink', 'peer-ink', 'rest', 'peer', 'under', 'shadow'].forEach(function (key) {
        var name = '--' + zone + '-' + key, value = values[key];
        if (value !== undefined && value !== null) stage.style.setProperty(name, String(value));
        else stage.style.removeProperty(name);
      });
    });
    if (active && palette.light) stage.style.setProperty('--home-app-ink', palette.light);
    else stage.style.removeProperty('--home-app-ink');
    return !!active;
  }
  function inkRungClasses(palette, active) {
    if (!active) return '';
    return ['tl', 'tr', 'br'].map(function (zone) {
      var rung = palette[zone].rung;
      return ['light', 'mist', 'mist-high', 'dark', 'dark-halo'].indexOf(rung) >= 0 ? ' ink-' + zone + '-' + rung : '';
    }).join('');
  }
  function idlePreview(t) {
    if (S.c.bg !== 'photo') return false;
    var onLight, onIdle;
    if (t.id === 'settings') { onLight = t.f.id === 'light' || t.f.id === 'warmth'; onIdle = t.f.id === 'idle' || t.f.id === 'brightness'; }
    else if (t.group === 'frame') { onLight = /^choice\.(light|warmth)\./.test(t.f.action); onIdle = /^choice\.(idle|brightness)\./.test(t.f.action); }
    // Lighting is an idle-only effect, so show the resting look while it is being
    // set (even when the idle timer is off) so the change is visible in the preview.
    if (onLight) return S.c.light !== 'off';
    if (onIdle) return S.c.idle !== 'off';
    return false;
  }
  function museumMode() { return /^met[1235]?$/.test(S.c.mode); }
  function displayedName(id) {
    return liveArt && !liveArt.image.hidden && liveArt.slot === id ? liveArt.info.name : wall(id).name;
  }
  // The Mac preview proxies the museums and precomputes a palette; the packaged
  // TV reads the same open-access APIs directly and keeps pixel analysis off the
  // device by reusing the current met wallpaper's bundled clock palette.
  var liveArt = null, museumRequest = null;
  var tvLiveArt = serifPreview && !onlinePreview && !!window.tizen;
  // Colourful, graphic, kid-friendly public-domain art across all eras:
  // Japanese woodblock prints (ukiyo-e), botanical and nature plates, Art
  // Nouveau, bold colour woodcuts/linocuts, and modern colour abstraction.
  // (True 1960s Pop Art stays in copyright, so it is not in these collections.)
  // The three museums already restrict results to public domain / CC0.
  var MUSEUM_TERMS = {
    cma: ['landscape', 'still life', 'portrait', 'botanical', 'flower', 'bird', 'butterfly', 'poster', 'textile', 'stained glass', 'color lithograph', 'color woodcut', 'abstract', 'composition', 'Art Nouveau'],
    met: ['Hiroshige', 'Hokusai', 'ukiyo-e', 'Kuniyoshi', 'Kunisada', 'Utagawa', 'Japanese woodblock print', 'Japanese color woodcut', 'shin-hanga'],
    aic: ['modern', 'abstract', 'cubism', 'Fauvism', 'orphism', 'Delaunay', 'Kandinsky', 'Klee', 'landscape', 'still life', 'portrait', 'poster', 'Art Nouveau', 'color lithograph', 'botanical'],
    smk: ['landscape', 'flower', 'still life', 'bird', 'poster', 'abstract', 'garden', 'marine', 'fruit', 'tree'],
    wel: ['botanical', 'flower', 'bird', 'butterfly', 'garden', 'landscape', 'fruit', 'tree', 'insect', 'plant', 'shell', 'fish'],
    harv: ['flower', 'bird', 'landscape', 'garden', 'still life', 'fruit', 'butterfly', 'tree', 'animal', 'sea', 'mountain', 'portrait'],
    smi: ['flower', 'bird', 'landscape', 'garden', 'still life', 'fruit', 'animal', 'butterfly', 'tree', 'pattern', 'design', 'color']
  };
  // API keys for keyed collections, injected at build from .local/ (empty in the public export).
  var API_KEYS = window.CLEANFRAME_KEYS || {};
  // Wellcome is a medical library: keep clinical and anatomical material out.
  var WELLCOME_MED = /anatom|dissect|surg|skeleton|cadaver|disease|syphilis|venereal|genital|patholog|autops|amputat|\bmedical\b|clinical|childbirth|obstetric|viscera|\bskull\b/i;
  var CMA_TYPES = { Drawing: 1, Painting: 1, Print: 1, Textile: 1, Poster: 1 };
  var MET_CLASSES = { Paintings: 1, Drawings: 1, Prints: 1, Textiles: 1, Designs: 1, Posters: 1 };
  // SMK (Denmark) returns many object kinds; keep the flat, printable, kid-safe ones.
  var SMK_TYPE = /painting|print|drawing|watercolou?r|gouache|poster|woodcut|lithograph|aquatint|etching/i;
  var HARVARD_CLASS = { Paintings: 1, Prints: 1, Drawings: 1 };
  var HARVARD_KINDS = ['Paintings', 'Prints', 'Drawings'];
  var SMI_TYPE = /painting|drawing|print|watercolor|textile|poster|lithograph|woodcut/i;
  var SMI_UNITS = ['SAAM', 'FSG', 'CHNDM', 'NPG'];
  var SMI_MUSEUM = { SAAM: 'Smithsonian American Art Museum', FSG: 'Smithsonian (Freer\u2013Sackler)', CHNDM: 'Cooper Hewitt, Smithsonian', NPG: 'National Portrait Gallery' };
  // Keep a larger recent-work window across all live collections.
  var ART_HISTORY_LIMIT = 200;
  // Earliest year to show. All eras from here on (Japanese prints, Art Nouveau,
  // botanical plates, modern), not modern-only, for a bigger, more colourful pool.
  var ART_MIN_YEAR = 1700;
  var museumProvider = 0;
  // Best-effort family filter: skip works whose text metadata flags adult content.
  // Not a guarantee; public-domain records are tagged inconsistently.
  // English plus a few Danish terms (SMK titles are often Danish): akt/nøgen = nude.
  var KID_UNSAFE = /\b(nudes?|nudity|naked|erotica?|genitals?|phallus|phallic|sexual|nsfw|shunga|akt|n\u00f8gen|n\u00f8gne)\b/i;
  // Specific works to exclude regardless of how the museum tagged them.
  var KID_BLOCK = /\b(last duty|letzte pflicht)\b/i;
  // Works excluded only when both an artist and a subject word appear (avoids
  // blocking unrelated abstract pieces that merely use a common word).
  function kidBlockedPair(text) { return /\botto\b/i.test(text) && /\b(fashion|mode)\b/i.test(text); }
  function kidSafe(text) { text = String(text || ''); return !KID_UNSAFE.test(text) && !KID_BLOCK.test(text) && !kidBlockedPair(text); }
  function metText(row) {
    var tags = (row.tags || []).map(function (tag) { return tag && tag.term; }).join(' ');
    return [row.title, row.objectName, row.classification, row.culture, row.period, row.medium, row.artistDisplayName, tags].join(' ');
  }
  function smkNames(list) {
    var out = [], i;
    if (!list) return '';
    for (i = 0; i < list.length; i++) { if (list[i] && list[i].name) out.push(list[i].name); }
    return out.join(' ');
  }
  function museumTerm(which) {
    var list = MUSEUM_TERMS[which];
    return encodeURIComponent(list[Math.floor(Math.random() * list.length)]);
  }
  function shuffleArt(list) {
    var i, j, v;
    for (i = list.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); v = list[i]; list[i] = list[j]; list[j] = v; }
    return list;
  }

  // Give each live work a bright, readable accent so the clock, label and auto
  // frame (--poster-ink) take a colour from the art, never a flat default. Uses
  // a museum-supplied colour when present, else a stable hue from the id. All
  // arithmetic, no pixel reads, so it stays off the TV animation path.
  function hexToRgb(hex) {
    hex = String(hex || '').replace('#', '');
    if (hex.length === 3) hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2);
    if (hex.length !== 6) return null;
    var n = parseInt(hex, 16);
    return isNaN(n) ? null : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2, d = max - min;
    if (d) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToHex(h, s, l) {
    h = (h % 360 + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    function to(v) { v = Math.round((v + m) * 255); v = v < 0 ? 0 : v > 255 ? 255 : v; var o = v.toString(16); return o.length < 2 ? '0' + o : o; }
    return '#' + to(r) + to(g) + to(b);
  }
  function hueFromId(id) {
    var h = 0, i; id = String(id || '');
    for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
    return h;
  }
  function vividHue(swatches) {
    var best = null, bestS = 0, i, rgb, hsl;
    for (i = 0; swatches && i < swatches.length; i++) {
      rgb = hexToRgb(swatches[i]);
      if (!rgb) continue;
      hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
      if (hsl[1] > bestS && hsl[2] > 0.12 && hsl[2] < 0.9) { bestS = hsl[1]; best = hsl[0]; }
    }
    return bestS > 0.18 ? best : null;
  }
  function artPalette(info) {
    var hue = null;
    if (info.hsl && info.hsl.s > 0.18) hue = info.hsl.h;
    if (hue === null) hue = vividHue(info.swatches);
    if (hue === null) hue = hueFromId(info.id);
    return { ink: hslToHex(hue, 0.72, 0.8), shade: 0, opacity: 0.48 };
  }
  function mountArtwork(slot, info, image) {
    if (!info.palette) info.palette = artPalette(info);
    var backdrop = image.cloneNode(false);
    backdrop.className = 'sheet-bg museum-backdrop';
    if (liveArt) {
      liveArt.image.parentNode.removeChild(liveArt.image);
      liveArt.backdrop.parentNode.removeChild(liveArt.backdrop);
    }
    sheetEl.insertBefore(backdrop, sheetEl.querySelector('.sheet-veil'));
    $('bg').insertBefore(image, $('bg').querySelector('.scrim'));
    liveArt = { slot: slot, image: image, backdrop: backdrop, info: info };
  }

  // The TV keeps one loaded image ahead. Never replace a live work with a
  // bundled slot while the next museum or its image CDN is still responding.
  var queuedArt = null, waitingForArt = false, feedTimer = 0, recentArt = [];
  if (tvLiveArt || onlinePreview) {
    try {
      var historyIds = JSON.parse(localStorage.getItem(KEY + '.recentArt'));
      if (Array.isArray(historyIds)) recentArt = historyIds.slice(-ART_HISTORY_LIMIT);
    } catch (err) { /* History is optional. */ }
  }
  function advanceArtwork() {
    if ((tvLiveArt || onlinePreview) && museumMode()) {
      if (waitingForArt) return;
      waitingForArt = true;
      // Don't make a press wait out the retry backoff: fetch again now.
      if (!queuedArt && !museumRequest && feedTimer) { clearTimeout(feedTimer); feedTimer = 0; }
      resetRotation();
      render();
      syncRotation();
    } else setLook({ wall: nextArtwork() }, { row: 'bg' });
  }
  function loadNextArt() {
    if (museumRequest || queuedArt || feedTimer || document.hidden || !museumMode() || S.c.bg !== 'photo') return;
    var request = museumRequest = (onlinePreview ? nextPreviewArtwork : liveArtwork)(function (info) {
      if (request !== museumRequest) return;
      if (!info) {
        // Narrow term pools run dry once a lot has been shown, and every
        // provider skips recent works, so fetches start returning nothing and
        // the frame sticks on the last artwork. Forget the oldest half of the
        // history so older works become eligible again; the most recent stay
        // blocked, so nothing repeats back-to-back.
        if (recentArt.length > 8) {
          recentArt = recentArt.slice(Math.floor(recentArt.length / 2));
          try { localStorage.setItem(KEY + '.recentArt', JSON.stringify(recentArt)); } catch (err) { /* In memory only. */ }
        }
        retry(); return;
      }
      var image = new Image();
      image.className = 'museum-photo';
      image.alt = '';
      image.onload = function () {
        if (request !== museumRequest) return;
        clearTimeout(feedTimer); feedTimer = 0;
        museumRequest = null;
        queuedArt = { info: info, image: image };
        if (!liveArt || waitingForArt) render();
      };
      image.onerror = function () { if (request === museumRequest) request.retry(); };
      image.src = info.imgSrc;
    });
    function retry() {
      if (museumRequest !== request) return;
      museumRequest = null;
      request.abort();
      clearTimeout(feedTimer);
      feedTimer = setTimeout(function () { feedTimer = 0; loadNextArt(); if (waitingForArt) render(); }, 15000);
      if (waitingForArt) render();
    }
    feedTimer = setTimeout(retry, 45000);
  }
  function syncTvMuseum(active, slot, t) {
    if (!museumMode() || S.c.bg !== 'photo') {
      clearTimeout(feedTimer); feedTimer = 0;
      if (museumRequest) museumRequest.abort();
      museumRequest = null; queuedArt = null; waitingForArt = false;
    }
    if (active && t.id === 'home' && !document.hidden) {
      if (queuedArt && (!liveArt || waitingForArt)) {
        mountArtwork(slot, queuedArt.info, queuedArt.image);
        recentArt.push(queuedArt.info.id);
        recentArt = recentArt.slice(-ART_HISTORY_LIMIT);
        try { localStorage.setItem(KEY + '.recentArt', JSON.stringify(recentArt)); } catch (err) { /* In memory only. */ }
        queuedArt = null; waitingForArt = false;
      }
      loadNextArt();
    }
    if (liveArt) {
      if (active) liveArt.slot = slot;
      liveArt.image.hidden = !active;
      liveArt.backdrop.hidden = !active;
      stage.classList.toggle('live-picture', active);
    }
  }
  function syncMuseum(shown, t) {
    var active = !!shown.met && S.c.bg === 'photo' && museumMode() && shown.id === S.c.wall && t.id !== 'wallpaper';
    syncTvMuseum(active, active ? shown.id : '', t);
  }

  var previewArtSequence = 0;
  function nextPreviewArtwork(cb) {
    previewArtSequence += 1;
    var token = ('n' + String(Date.now()) + 'x' + String(previewArtSequence)).replace(/[0-9]/g, function (digit) { return 'abcdefghij'.charAt(Number(digit)); });
    return previewArtwork(token, cb);
  }

  function previewArtwork(slot, cb) {
    var request = new window.XMLHttpRequest();
    request.open('POST', '/museum/next/' + slot);
    request.setRequestHeader('X-CleanFrame', 'preview');
    request.timeout = 25000;
    request.onload = function () {
      var info = null;
      if (request.status !== 200) { cb(null); return; }
      try { info = JSON.parse(request.responseText); } catch (err) { info = null; }
      if (info) info.imgSrc = '/museum/' + info.id + '.jpg';
      cb(info);
    };
    request.onerror = request.ontimeout = function () { cb(null); };
    request.retry = function () { cb(null); };
    request.send();
    return request;
  }

  function liveArtwork(cb) {
    var ctl = { dead: false, xhr: null };
    ctl.abort = function () { ctl.dead = true; if (ctl.xhr) { try { ctl.xhr.abort(); } catch (err) {} } };
    function get(url, next) {
      if (ctl.dead) return;
      var request = ctl.xhr = new window.XMLHttpRequest();
      request.open('GET', url);
      request.timeout = 12000;
      request.onreadystatechange = function () {
        var data = null;
        if (request.readyState !== 4 || ctl.dead) return;
        if (request.status === 200) { try { data = JSON.parse(request.responseText); } catch (err) { data = null; } }
        next(data);
      };
      try { request.send(); } catch (err) { next(null); }
    }
    function cleveland(done) {
      get('https://openaccess-api.clevelandart.org/api/artworks/?cc0=1&has_image=1&limit=100&q=' + museumTerm('cma'), function (data) {
        var rows = data && data.data, i, row, img;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          if (row.share_license_status !== 'CC0' || !CMA_TYPES[row.type]) continue;
          if ((row.creation_date_earliest || 0) < ART_MIN_YEAR) continue;
          if (!kidSafe([row.title, row.description, row.technique, row.type, row.creators && row.creators[0] && (row.creators[0].description || row.creators[0].name)].join(' '))) continue;
          img = row.images && (row.images.print || row.images.web);
          if (recentArt.indexOf('cma-' + row.id) >= 0) continue;
          if (!img || !img.url || !row.creators || !row.creators.length) continue;
          done({ id: 'cma-' + row.id, museum: 'Cleveland Museum of Art',
            artist: row.creators[0].description || row.creators[0].name || 'Unknown',
            name: row.title || '', date: row.creation_date || '', imgSrc: img.url });
          return;
        }
        done(null);
      });
    }
    function metropolitan(done) {
      var year = new Date().getFullYear();
      get('https://collectionapi.metmuseum.org/public/collection/v1.1/search?isPublicDomain=true&hasImages=true&dateBegin=' + ART_MIN_YEAR + '&dateEnd=' + year + '&q=' + museumTerm('met'), function (data) {
        var ids = data && data.objectIDs, tries = 0;
        ids = shuffleArt((ids || []).slice());
        ids = ids.filter(function (id) { return recentArt.indexOf('met-' + id) < 0; });
        // Most hits are photographs or untitled studies; try a few before giving up.
        (function next() {
          if (ctl.dead || tries >= 8 || tries >= ids.length) { done(null); return; }
          get('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + ids[tries++], function (row) {
            if (row && recentArt.indexOf('met-' + row.objectID) < 0 && row.isPublicDomain && row.primaryImage &&
                (row.objectBeginDate || 0) >= ART_MIN_YEAR && MET_CLASSES[row.classification] && row.artistDisplayName && kidSafe(metText(row))) {
              done({ id: 'met-' + row.objectID, museum: 'The Met', artist: row.artistDisplayName,
                name: row.title || '', date: row.objectDate || '', imgSrc: (row.primaryImage || row.primaryImageSmall).replace(/ /g, '%20') });
            } else next();
          });
        })();
      });
    }
    function chicago(done) {
      var fields = 'id,title,artist_title,date_display,date_start,image_id,is_public_domain,artwork_type_title,style_titles,color';
      var query = { bool: { filter: [{ term: { is_public_domain: true } }, { range: { date_start: { gte: ART_MIN_YEAR } } }, { exists: { field: 'image_id' } }] } };
      var params = { limit: 100, fields: fields.split(','), q: decodeURIComponent(museumTerm('aic')), query: query };
      get('https://api.artic.edu/api/v1/artworks/search?params=' + encodeURIComponent(JSON.stringify(params)), function (data) {
        var rows = data && data.data, i, row;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          if (!row.is_public_domain || !row.image_id || !row.artist_title || row.date_start < ART_MIN_YEAR) continue;
          if (['Painting', 'Drawing', 'Print', 'Textile', 'Poster'].indexOf(row.artwork_type_title) < 0) continue;
          if (recentArt.indexOf('aic-' + row.id) >= 0 || !kidSafe([row.title, row.artist_title, row.style_titles].join(' '))) continue;
          done({ id: 'aic-' + row.id, museum: 'Art Institute of Chicago', artist: row.artist_title,
            name: row.title || '', date: row.date_display || '',
            imgSrc: 'https://www.artic.edu/iiif/2/' + encodeURIComponent(row.image_id) + '/full/1686,/0/default.jpg',
            hsl: row.color ? { h: row.color.h, s: (row.color.s || 0) / 100 } : null });
          return;
        }
        done(null);
      });
    }
    function statens(done) {
      get('https://api.smk.dk/api/v1/art/search/?lang=en&rows=40&offset=0&filters=%5Bhas_image%3Atrue%5D,%5Bpublic_domain%3Atrue%5D&keys=' + museumTerm('smk'), function (data) {
        var rows = data && data.items, i, row, iiif, prod, artist, pdate, year, titles, title, names, text;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          iiif = row.image_iiif_id;
          if (!iiif || recentArt.indexOf('smk-' + row.id) >= 0) continue;
          prod = row.production;
          artist = prod && prod[0] && prod[0].creator;
          if (!artist) continue;
          pdate = row.production_date && row.production_date[0] && row.production_date[0].start;
          year = pdate ? parseInt(String(pdate).slice(0, 4), 10) : 0;
          if (!year || year < ART_MIN_YEAR) continue;
          names = smkNames(row.object_names) + ' ' + ((row.techniques || []).join(' '));
          if (!SMK_TYPE.test(names)) continue;
          titles = row.titles;
          title = (titles && titles[0] && titles[0].title) || '';
          text = [title, artist, names].join(' ');
          if (!kidSafe(text)) continue;
          done({ id: 'smk-' + row.id, museum: 'National Gallery of Denmark', artist: artist,
            name: title, date: String(year), imgSrc: iiif + '/full/!1686,/0/default.jpg',
            swatches: row.colors || [] });
          return;
        }
        done(null);
      });
    }
    function wellcome(done) {
      get('https://api.wellcomecollection.org/catalogue/v2/works?items.locations.license=cc0,pdm&items.locations.locationType=iiif-image&pageSize=40&include=items,production,contributors,subjects&query=' + museumTerm('wel'), function (data) {
        var rows = data && data.results, i, row, items, locs, loc, j, k, iiif, prod, dd, label, match, year, subs, text, contribs, artist;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          if (recentArt.indexOf('wel-' + row.id) >= 0) continue;
          iiif = '';
          items = row.items || [];
          for (j = 0; j < items.length && !iiif; j++) {
            locs = items[j].locations || [];
            for (k = 0; k < locs.length; k++) {
              loc = locs[k];
              if (loc.locationType && loc.locationType.id === 'iiif-image' && loc.url) { iiif = loc.url; break; }
            }
          }
          if (!iiif) continue;
          year = 0;
          prod = row.production || [];
          for (j = 0; j < prod.length && !year; j++) {
            dd = prod[j].dates || [];
            for (k = 0; k < dd.length && !year; k++) {
              label = String(dd[k].label || '');
              match = label.match(/\d{4}/);
              if (match) year = parseInt(match[0], 10);
            }
          }
          if (year && year < ART_MIN_YEAR) continue;
          subs = (row.subjects || []).map(function (s) { return s.label; }).join(' ');
          text = [row.title, subs].join(' ');
          if (!kidSafe(text) || WELLCOME_MED.test(text)) continue;
          contribs = row.contributors || [];
          artist = (contribs[0] && contribs[0].agent && contribs[0].agent.label) || 'Wellcome Collection';
          done({ id: 'wel-' + row.id, museum: 'Wellcome Collection', artist: artist,
            name: row.title || '', date: year ? String(year) : '',
            imgSrc: iiif.replace(/\/info\.json$/, '') + '/full/1686,/0/default.jpg' });
          return;
        }
        done(null);
      });
    }
    function harvard(done) {
      var key = API_KEYS.harvard;
      if (!key) { done(null); return; }
      var cls = HARVARD_KINDS[Math.floor(Math.random() * HARVARD_KINDS.length)];
      get('https://api.harvardartmuseums.org/object?apikey=' + key + '&hasimage=1&size=45&sort=random&classification=' + encodeURIComponent(cls) + '&fields=id,title,dated,datebegin,people,classification,copyright,imagepermissionlevel,primaryimageurl,colors&q=' + museumTerm('harv'), function (data) {
        var rows = data && data.records, i, row, people, artist, text;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          if (recentArt.indexOf('harv-' + row.id) >= 0) continue;
          // Displayable, no active copyright claim, and old enough to be public domain.
          if (!row.primaryimageurl || row.imagepermissionlevel !== 0 || row.copyright) continue;
          if (HARVARD_CLASS[row.classification] !== 1) continue;
          if (!row.datebegin || row.datebegin < ART_MIN_YEAR || row.datebegin > 1900) continue;
          people = row.people || [];
          artist = people[0] && people[0].name;
          if (!artist) continue;
          text = [row.title, artist, row.classification].join(' ');
          if (!kidSafe(text)) continue;
          done({ id: 'harv-' + row.id, museum: 'Harvard Art Museums', artist: artist,
            name: row.title || '', date: row.dated || String(row.datebegin), imgSrc: row.primaryimageurl,
            swatches: (row.colors || []).map(function (c) { return c.color; }) });
          return;
        }
        done(null);
      });
    }
    function smithsonian(done) {
      var key = API_KEYS.smithsonian;
      if (!key) { done(null); return; }
      var unit = SMI_UNITS[Math.floor(Math.random() * SMI_UNITS.length)];
      var q = museumTerm('smi') + '%20AND%20unit_code:' + unit + '%20AND%20online_media_type:Images';
      get('https://api.si.edu/openaccess/api/v1.0/search?api_key=' + key + '&rows=40&q=' + q, function (data) {
        var rows = data && data.response && data.response.rows, i, row, c, dnr, ids, media, m, artist, otype, year, dates, firstDate, match, text;
        if (!rows || !rows.length) { done(null); return; }
        shuffleArt(rows);
        for (i = 0; i < rows.length; i++) {
          row = rows[i];
          if (recentArt.indexOf('smi-' + row.id) >= 0) continue;
          c = row.content || {};
          dnr = c.descriptiveNonRepeating || {};
          ids = c.indexedStructured || {};
          media = (dnr.online_media && dnr.online_media.media) || [];
          m = media[0];
          if (!m || !m.idsId || !(m.usage && m.usage.access === 'CC0')) continue;
          otype = (ids.object_type || []).join(' ');
          if (!SMI_TYPE.test(otype)) continue;
          artist = ids.name && ids.name[0];
          if (!artist) continue;
          dates = ids.date || [];
          firstDate = dates[0] || '';
          year = 0;
          match = String(firstDate).match(/\d{4}/);
          if (match) year = parseInt(match[0], 10);
          if (year && year < ART_MIN_YEAR) continue;
          text = [row.title, artist, otype].join(' ');
          if (!kidSafe(text)) continue;
          done({ id: 'smi-' + row.id, museum: SMI_MUSEUM[unit] || 'Smithsonian', artist: artist,
            name: row.title || '', date: firstDate || (year ? String(year) : ''),
            imgSrc: 'https://ids.si.edu/ids/iiif/' + encodeURIComponent(m.idsId) + '/full/1686,/0/default.jpg' });
          return;
        }
        done(null);
      });
    }
    // Cycle the first-choice collection; failed providers fall through to the others.
    var providers = [metropolitan, cleveland, chicago, statens, wellcome, harvard, smithsonian], start = museumProvider++ % providers.length;
    var order = providers.slice(start).concat(providers.slice(0, start));
    function attempt(i) {
      if (ctl.dead) return;
      if (i >= order.length) { cb(null); return; }
      ctl.retry = function () { attempt(i + 1); };
      order[i](function (info) { if (ctl.dead) return; if (info) cb(info); else attempt(i + 1); });
    }
    attempt(0);
    return ctl;
  }

  function render() {
    var t = top(), sheet = !!V[t.id].sheet, shown = wall(S.shown ? S.shown.wall : S.c.wall), palette = ADAPTIVE_INK[shown.id];
    var adaptive = applyAdaptiveInk(palette), tr = adaptive && palette.tr ? palette.tr.pol : shown.ut.tr, br = adaptive && palette.br ? palette.br.pol : shown.ut.br;
    stage.className = 'stage bg-' + S.c.bg + ' l-' + S.c.layout + ' v-' + S.variant + ' m-' + (materialApplies() ? S.c.material : 'none') + ' f-' + S.c.focus + ' a-' + S.c.apps + ' u-' + S.c.controls + ' g-' + S.geom + ' tone-' + shown.tone + ' tr-' + tr + ' br-' + br + wallClasses(shown) + inkRungClasses(palette, adaptive) + ' at-' + t.id + ' font-' + homeFont() + (homeFont() !== 'manrope' ? ' font-custom' : '') + (S.fontSwitch ? ' is-font-switch' : '') + (adaptive ? ' has-adaptive-ink adaptive-tl-' + palette.tl.pol : '') + (!adaptive && shown.clockInk ? ' has-clock-ink' : '') + (!adaptive && shown.dockClockInk ? ' has-dock-clock-ink' : '') + (registeredMaterial(shown.id) ? ' registered-material' : '') + (sheet && t.id !== 'settings' ? ' is-sheet' : '') + (S.reflow ? ' is-reflow' : '')
      + (t.id === 'settings' || isSettingsDetail(t) ? ' with-preview' : '') + ' frame-' + S.c.frame + ' border-' + S.c.border + ' title-' + S.c.title + ' light-' + S.c.light + ' warmth-' + S.c.warmth;
    if (serifPreview) stage.classList.add('serif-ui');
    if (serifPreview && S.c.bg === 'photo') {
      stage.classList.add('exhibition');
    }
    if (onlinePreview || tvLiveArt) syncMuseum(shown, t);
    if (!adaptive && shown.clockInk) stage.style.setProperty('--clock-ink', shown.clockInk);
    else stage.style.removeProperty('--clock-ink');
    if (!adaptive && shown.dockClockInk) stage.style.setProperty('--dock-clock-ink', shown.dockClockInk);
    else stage.style.removeProperty('--dock-clock-ink');
    applyHomeFont();
    syncIdle();
    sceneEl.style.setProperty('--idle-dim', String((100 - Number(S.c.brightness)) / 100));
    // Idle credit reads 10% brighter than the dimmed artwork, as a quiet grey.
    var creditGrey = Math.round(255 * Math.min(Number(S.c.brightness) + 10, 100) / 100);
    sceneEl.style.setProperty('--idle-credit', 'rgb(' + creditGrey + ',' + creditGrey + ',' + creditGrey + ')');
    sceneEl.classList.toggle('idle-preview', idlePreview(t));
    if (!sheet || t.id === 'settings') renderHome(t);
    renderSheet(t, sheet);
    renderAppearance(t);
    renderFocusStatus(t);
  }

  function applyHomeFont() {
    var id = homeFont(), f = FONTS[id], primary = fontRole(id, 'primary'), ui = fontRole(id, 'ui'), metrics = fontMetrics[id];
    if (appliedFont === id && appliedFontMetrics === metrics) return;
    appliedFont = id; appliedFontMetrics = metrics;
    var values = { 'display-family': '"' + f.family + '"', 'ui-family': '"' + ui.family + '"', 'primary-family': '"' + primary.family + '"', 'display-weight': f.display, 'ui-weight': ui.weight, 'primary-weight': primary.weight, 'clock-weight': f.clock,
      'clock-shift': px(fontShift('clock', 48)), 'utility-shift': px(fontShift('ui', 28)), 'action-shift': px(fontShift('ui', 30)), 'heading-shift': px(fontShift('ui', 48)), 'full-name-shift': px(fontShift('primary', 30)), 'clock-digit': px(metrics ? metrics.digitCell : 0) };
    Object.keys(values).forEach(function (key) { homeEl.style.setProperty('--font-' + key, String(values[key])); });
  }

  function homeState(t) {
    var h = S.c.home, hs = { mode: 'browse', zone: null, i: Math.max(0, ensureSel()), u: -1, lifted: false, from: -1, arr: null, items: h.map(function (id) { return { key: id, kind: 'app', id: id }; }) };
    if (isSettingsDetail(t) || t.id === 'settings') hs.zone = 'apps';
    else if (t.id === 'home') { hs.zone = t.f.zone; hs.u = t.f.u; }
    return hs;
  }

  function renderHome(t) {
    var hs = homeState(t);
    renderCaption(t, hs);
    renderUtils(hs);
    if (S.c.layout === 'horizon') {
      photoMode = null;
      appFocusName.className = 'app-focus-name';
      renderHorizon(hs);
      return;
    }
    if (S.c.layout === 'list') renderList(hs);
    else { photoMode = null; renderDock(hs); }
    renderAppFocusName(hs);
  }

  function clockText() {
    var d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes();
    return h + ':' + (m < 10 ? '0' : '') + m;
  }
  function clockHtml() {
    var text = clockText(), metrics = fontMetrics[homeFont()];
    if (!metrics || !metrics.digitCell) return text;
    return text.replace(/[0-9]/g, function (digit) { return '<span class="clock-digit">' + digit + '</span>'; });
  }
  var posterClockKey = '', posterMarkup = '';
  function posterClock() {
    var now = new Date(), hour = now.getHours(), minute = now.getMinutes(), key = hour + ':' + minute;
    var hours = ('0' + (hour % 12 || 12)).slice(-2), minutes = ('0' + minute).slice(-2);
    var period = hour < 12 ? 'AM' : 'PM', i, spokes = '', dots = '';
    if (key === posterClockKey) return posterMarkup;
    for (i = 0; i < 6; i++) spokes += '<path d="M0 -45V45" transform="rotate(' + (30 * i) + ')"/>';
    for (i = 0; i < 60; i++) {
      dots += '<circle cx="' + (5 + i % 10 * 10) + '" cy="' + (5 + Math.floor(i / 10) * 10) +
        '" r="3.3" opacity="' + (i < minute ? '1' : '.25') + '"/>';
    }
    posterClockKey = key;
    posterMarkup = '<span class="clock" role="img" aria-label="' + hours + ':' + minutes + ' ' + period +
      '">' + hours + '<br>' + minutes + '</span><div class="minute-mark" aria-hidden="true">' +
      '<svg viewBox="-50 -50 100 100" stroke="currentColor" stroke-width="10">' + spokes + '</svg>' +
      '<span>' + period + '</span><svg class="minute-grid" viewBox="0 0 100 60" fill="currentColor">' + dots + '</svg></div>';
    return posterMarkup;
  }
  function renderCaption(t, hs) {
    var html = '<span class="clock">' + clockHtml() + '</span>';
    if (S.c.layout !== 'horizon' && S.c.apps !== 'icons' && hs.items[hs.i] && (S.c.layout === 'list' ? photoLabel(hs.items[hs.i].id, false).size < 88 || photoLabel(hs.items[hs.i].id, false).ellipsis : hs.zone === 'apps' && reducedDockLabel(hs.items[hs.i].id))) html += '<span class="cap-line full-name">' + esc(app(hs.items[hs.i].id).name) + '</span>';
    var work = wall(S.shown ? S.shown.wall : S.c.wall);
    if (stage.classList.contains('exhibition')) {
      var info = liveArt && !liveArt.image.hidden ? liveArt.info : work.met || { name: work.name, artist: '', museum: '', date: '', palette: { ink: '#fff6dc', shade: 0, opacity: .48 } };
      var colors = info.palette || (work.met || metWorks[0].met).palette, shade = colors.shade;
      stage.style.setProperty('--poster-ink', colors.ink);
      stage.style.setProperty('--poster-shade', 'rgba(' + [shade, shade, shade, colors.opacity].join(',') + ')');
      html = posterClock() + '<div class="work-label"><span>' + esc(info.museum || (work.met ? 'The Met' : '')) + '</span><strong>' +
        esc(info.name || work.name) + '</strong><div>' + esc(info.artist) + (info.date ? ' · ' + esc(info.date) : '') + '</div></div>';
    }
    setHTML(caption, html);
  }

  function utilBtn(z, i, action, inner, extra, name) {
    return '<button type="button" tabindex="-1" class="u' + (extra || '') + '" data-z="' + z + '" data-i="' + i + '" data-action="' + action + '" aria-label="' + esc(name) + '"><span class="u-content">' + inner + '</span></button>';
  }
  function artworkActionLabel() {
    return waitingForArt ? (museumRequest ? 'Loading artwork…' : 'Retrying artwork…') : 'Next artwork';
  }
  function renderUtils(hs) {
    var html = '', style = hs.mode === 'arrange' && S.c.controls !== 'text' ? 'both' : S.c.controls;
    var iconsOnly = style === 'icons', U = utils(), focused = null;
    utilsEl.className = 'utils quiet-utils is-' + style + (hs.zone === 'util' || hs.zone === 'ctl' ? ' is-awake' : '');
    U.forEach(function (u, i) { html += utilBtn('util', i, 'util.' + u, icon(UTIL[u][1], '', true) + '<span class="u-label">' + (u === 'advance' ? artworkActionLabel() : UTIL[u][0]) + '</span>', '', UTIL[u][0]); });
    setHTML(utilsEl, html);
    Array.prototype.forEach.call(utilsEl.querySelectorAll('.u'), function (b) {
      var z = b.getAttribute('data-z'), focus = hs.zone === z && hs.u === Number(b.getAttribute('data-i'));
      if (b.getAttribute('data-action') === 'util.advance') {
        b.setAttribute('aria-busy', waitingForArt ? 'true' : 'false');
        b.setAttribute('title', artworkActionLabel());
      }
      b.className = b.className.replace(/\s+is-focus/g, '') + (focus ? ' is-focus' : '');
      if (focus) focused = b;
    });
    renderUtilFocusLabel(iconsOnly ? focused : null);
    renderUtilityLens(focused, iconsOnly);
  }
  function renderUtilFocusLabel(button) {
    var text, key, r, sr, scale, width, x;
    if (!button) { utilFocusLabel.className = 'util-focus-label'; utilFocusKey = ''; return; }
    text = S.err ? 'Not saved. OK tries again.' : button.getAttribute('data-action') === 'util.advance' ? artworkActionLabel() : button.getAttribute('aria-label');
    key = button.getAttribute('data-action') + '|' + text + '|' + homeFont();
    if (key !== utilFocusKey) {
      utilFocusLabel.className = 'util-focus-label'; utilFocusLabel.textContent = text;
      if (!serifPreview) utilFocusLabel.offsetWidth;
      utilFocusKey = key;
    }
    r = button.getBoundingClientRect(); sr = homeEl.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    width = Math.ceil(textWidth(text, 28, 500, -.2) + 8); x = (r.left + r.width / 2 - sr.left) / scale - width / 2;
    if (S.c.layout === 'list') x = 1730 - width;
    utilFocusLabel.style.width = width + 'px'; utilFocusLabel.style.left = clamp(x, 112, 1808 - width) + 'px';
    utilFocusLabel.style.top = ((S.c.layout === 'list' ? (r.top + r.height / 2 - sr.top) / scale - 19 : 140) + fontShift('ui', 28)) + 'px';
    utilFocusLabel.className = 'util-focus-label is-on';
  }
  function renderUtilityLens(button, iconsOnly) {
    var r, label, sr, scale, x, y, width, key, el;
    if (!button || S.c.focus !== 'glass' || S.c.layout === 'horizon') {
      utPlates.forEach(function (plateEl) { plateEl.className = 'ph-plate ut-lens is-outgoing'; });
      utPlateKey = null;
      return;
    }
    r = button.getBoundingClientRect(); sr = homeEl.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    y = (r.top - sr.top) / scale + 2;
    if (S.c.layout === 'list') {
      label = iconsOnly ? utilFocusLabel : button.querySelector('.u-label');
      x = (label.getBoundingClientRect().left - sr.left) / scale - 24;
      width = 1800 - x;
    } else {
      // Dock icons keep a fixed lens; the separate caption cannot overlap its neighbours.
      x = (r.left - sr.left) / scale; width = r.width / scale;
    }
    key = button.getAttribute('data-action') + '|' + x + '|' + y + '|' + width;
    if (key !== utPlateKey) {
      utPlates[utPlateIndex].className = 'ph-plate ut-lens is-outgoing';
      utPlateIndex = 1 - utPlateIndex; el = utPlates[utPlateIndex];
      el.className = 'ph-plate ut-lens is-preparing';
      el.style.width = width + 'px'; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      fieldTransform(utFields[utPlateIndex], x, y, width, 60);
      el.offsetWidth;
      utPlateKey = key;
    }
    fieldTransform(utFields[utPlateIndex], x, y, width, 60);
    utPlates[utPlateIndex].className = 'ph-plate ut-lens is-current on-focus';
  }
  function renderAppFocusName(hs) {
    var it = hs.items[hs.i], width, x, y, placement;
    if (S.c.apps !== 'icons' || hs.mode !== 'browse' || hs.zone !== 'apps' || !it) { appFocusName.className = 'app-focus-name'; return; }
    appFocusName.textContent = app(it.id).name;
    width = Math.min(S.c.layout === 'list' ? 1056 : 1640, Math.ceil(textWidth(app(it.id).name, S.c.layout === 'list' ? 40 : 36, 500, -.6, 'primary') + 8));
    appFocusName.style.width = width + 'px';
    if (S.c.layout === 'list') {
      x = 280; placement = phFields[photoPlateIndex]._placement;
      y = placement.y + placement.height / 2 - 24;
    } else {
      x = clamp(dockAnchorCenter - width / 2, 140, 1780 - width); y = 932;
    }
    appFocusName.style.left = x + 'px'; appFocusName.style.top = (y + fontShift('primary', S.c.layout === 'list' ? 40 : 36)) + 'px';
    appFocusName.className = 'app-focus-name is-on';
  }

  // Fixed slots keep the row still while the label and indicator move together.
  function renderHorizon(hs) {
    var selected = hs.items[hs.i], count = hs.items.length, pitch = Math.min(204, 1728 / count);
    var start = 864 - (count - 1) * pitch / 2, centre = start + hs.i * pitch;
    if (serifPreview) {
      var margin = (1728 - pitch * count) / 2;
      horizonRow.style.setProperty('--shelf-margin', px(margin));
      horizonRow.parentNode.style.setProperty('--shelf-offset', px(margin * .60));
    }
    var label = selected && hs.zone !== 'util' ? app(selected.id).name : '', half;
    horizonFocus.hidden = !label;
    if (label) {
      if (horizonName.textContent !== label) horizonName.textContent = label;
      horizonFocus.style.transform = 'translate3d(' + centre + 'px,0,0)';
      // Keep the indicator on the icon. Only very long labels at the ends shift inward.
      half = Math.min(430, Math.ceil(textWidth(label, 46, 600, -.46, 'display') / 2) + 8);
      horizonName.style.left = px(clamp(centre, half - 32, 1760 - half) - centre);
    }
    keyed(horizonRow, hs.items, function (el, it, i) {
      var a = app(it.id), focus = hs.zone === 'apps' && i === hs.i;
      setContent(el, it.id, function () { return appMark(a, 94, 76, 62) + portTag(a); });
      el.className = 'horizon-app' + (focus ? ' is-focus' : '');
      el.style.left = px(start + i * pitch - 68);
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', a.name);
      attrs(el, 'app', i, 'home.app.' + it.id);
    });
  }
  function portTag(a) {
    return isInput(a) ? '<span class="port-tag" aria-hidden="true">HDMI ' + a.input + '</span>' : '';
  }

  function dockGeom(n) {
    var m = DOCK_MODES[S.c.apps], vis = Math.max(1, Math.min(5, n)), shelfW = vis * m.pitch - 8, w = shelfW + 32;
    var broad = S.geom === 'broad' && n > 5;
    if (n < 0) { w = 912; shelfW = 880; }
    else if (broad) { w = 1728; shelfW = 1696; }
    return { x: Math.round((1920 - w) / 2), y: 908 - m.th - 32, h: m.th + 32, w: w, shelf: shelfW, vis: vis, broad: broad, empty: n < 0, tw: m.tw, th: m.th, pitch: m.pitch };
  }
  /* Five centred: the window moves one tile when focus passes an edge. Broad: keep a
     148px glimpse of the neighbour, as the current dock does. */
  function dockOffset(n, i, g) {
    var off, left, first, glimpse = g.tw / 2;
    if (g.broad) {
      off = scroll.off * g.pitch; left = i * g.pitch;
      if (left - off < (i > 0 ? glimpse : 0)) off = left - (i > 0 ? glimpse : 0);
      if (left + g.tw - off > g.shelf - (i < n - 1 ? glimpse : 0)) off = left + g.tw - g.shelf + (i < n - 1 ? glimpse : 0);
      off = clamp(off, 0, Math.max(0, n * g.pitch - 8 - g.shelf));
      if (!S.reflow) { scroll.off = off / g.pitch; scroll.first = Math.round(scroll.off); }
      return off;
    }
    first = clamp(scroll.first, 0, Math.max(0, n - g.vis));
    if (i < first) first = i;
    if (i > first + g.vis - 1) first = i - g.vis + 1;
    if (!S.reflow) { scroll.first = first; scroll.off = first; }
    return first * g.pitch;
  }
  function dockTileHtml(it, full) {
    var a, body;
    if (it.kind === 'add') return '<span class="add">' + icon('plus') + '</span><span class="label">' + (full ? 'Home is full' : 'Add app') + '</span>';
    a = app(it.id);
    body = S.c.apps === 'text' ? '' : appMark(a, S.c.apps === 'icons' ? 136 : 120, S.c.apps === 'icons' ? 88 : 72, S.c.apps === 'icons' ? 72 : 58);
    if (S.c.apps === 'icons') body += portTag(a);
    return body + (S.c.apps === 'icons' ? '' : '<span class="label" style="font-size:' + dockLabelSize(a.id) + 'px;top:' + ((S.c.apps === 'text' ? 28 : 128) + fontShift('primary', dockLabelSize(a.id))) + 'px"><span class="label-ink">' + esc(a.name) + '</span></span>') + '<span class="nudge nudge-l">' + icon('left') + '</span><span class="nudge nudge-r">' + icon('right') + '</span>';
  }
  /* A wide label can reach the shelf before its icon. Check the rendered icon box,
     including during the track's 180ms transition, so both disappear together. */
  function syncDockEdges() {
    var broad = S.c.layout === 'dock' && S.geom === 'broad', clip = shelf.getBoundingClientRect(), changes = [];
    Array.prototype.forEach.call(track.querySelectorAll('.tile'), function (tile) {
      var content = tile.querySelector(S.c.apps === 'text' ? '.label-ink' : '.mark'), r = content ? content.getBoundingClientRect() : null;
      var outside = broad && r && (r.right <= clip.left || r.left >= clip.right);
      var cls = tile.className.replace(/\s+is-outside-icon/g, '') + (outside ? ' is-outside-icon' : '');
      if (tile.className !== cls) changes.push({ tile: tile, cls: cls });
    });
    changes.forEach(function (change) { change.tile.className = change.cls; });
  }
  function trackDockEdges() {
    dockEdgeFrame = 0;
    if (S.c.layout !== 'dock' || S.geom !== 'broad') return;
    syncDockEdges();
    if (Date.now() < dockEdgeUntil) dockEdgeFrame = window.requestAnimationFrame(trackDockEdges);
  }

  function renderDock(hs) {
    var items = hs.items, n = items.length, empty = hs.mode !== 'arrange' && !n, g = dockGeom(empty ? -1 : n);
    var anchor = clamp(hs.i, 0, Math.max(0, n - 1)), off = empty ? 0 : dockOffset(n, anchor, g);
    var full = false, ns = n;
    var tileFocus = hs.zone === 'apps' || hs.zone === 'tiles', tileSel = hs.zone === 'util' || hs.zone === 'act' || hs.zone === 'ctl';
    var focusItem = items[anchor], s, ax, label, width;

    dock.className = 'dock' + (empty ? ' is-empty' : '');
    dock.style.left = g.x + 'px'; dock.style.top = g.y + 'px'; dock.style.width = g.w + 'px'; dock.style.height = g.h + 'px';
    dock.style.setProperty('--tile-w', g.tw + 'px'); dock.style.setProperty('--tile-h', g.th + 'px'); dock.style.setProperty('--dock-h', g.h + 'px');
    dock.style.setProperty('--nudge-top', ((g.th - 48) / 2) + 'px');
    dockAnchorCenter = g.x + 16 + anchor * g.pitch - off + g.tw / 2;
    IMG.mat.style.left = (-g.x) + 'px'; IMG.mat.style.top = (-g.y) + 'px';
    IMG.mat.style.transformOrigin = '960px ' + (g.y + g.h / 2) + 'px';
    matScrim.style.left = (-g.x) + 'px'; matScrim.style.top = (SCRIM_Y - g.y) + 'px';
    matScrim.style.transformOrigin = '960px ' + (g.y + g.h / 2 - SCRIM_Y) + 'px';
    shelf.style.width = g.shelf + 'px';
    shelf.className = 'shelf' + (g.broad && off > 0 ? ' fade-l' : '') + (g.broad && off + g.shelf < n * g.pitch - 8 ? ' fade-r' : '');

    keyed(track, empty ? [] : items, function (el, it, i) {
      var a = it.id ? app(it.id) : null, left = i * g.pitch, focus = tileFocus && i === anchor, sel = tileSel && i === anchor;
      var lifted = hs.lifted && i === anchor, partial = g.broad && (left - off < -1 || left + g.tw - off > g.shelf + 1);
      setContent(el, it.kind + '|' + (it.id || '') + '|' + (it.id ? dockLabelSize(it.id) : full) + '|' + S.c.bg + '|' + S.c.apps + '|' + homeFont(), function () { return '<span class="tile-content">' + dockTileHtml(it, full) + '</span>'; });
      el.className = 'tile k-' + it.kind + (focus ? ' is-focus' : '') + (sel ? ' is-sel' : '') + (lifted ? ' is-lifted' : '') + (partial ? ' is-partial' : '')
        + (a && !a.mark ? ' is-text' : '') + (it.kind === 'add' && full ? ' is-full' : '') + (it.kind === 'app' && S.press === it.id ? ' is-press' : '')
        + (lifted && i === 0 ? ' no-l' : '') + (lifted && i >= ns - 1 ? ' no-r' : '');
      el.style.transform = 'translate3d(' + left + 'px,0,0)';
      el.setAttribute('role', 'button');
      if (a) el.setAttribute('aria-label', a.name);
      if (hs.mode === 'arrange') attrs(el, 'tile', i, 'arrange.' + (it.kind === 'add' ? 'add' : (it.kind === 'ph' ? 'placeholder.' : 'tile.') + it.id));
      else attrs(el, 'app', i, 'home.app.' + it.id);
    });
    track.style.transform = 'translate3d(' + (-off) + 'px,0,0)';
    syncDockEdges();
    if (g.broad) {
      dockEdgeUntil = Date.now() + 220;
      if (!dockEdgeFrame) dockEdgeFrame = window.requestAnimationFrame(trackDockEdges);
    }
    plate.className = 'plate' + (!n || empty || hs.zone === null ? '' : hs.lifted ? ' on-lift' : tileFocus ? ' on-focus' : tileSel ? ' on-sel' : '');
    plate.style.transform = 'translate3d(' + (anchor * g.pitch) + 'px,0,0)';

    cueL.style.left = (g.x - 72) + 'px'; cueR.style.left = (g.x + g.w + 24) + 'px';
    cueL.style.top = cueR.style.top = (g.y + g.h / 2 - 24) + 'px';
    cueL.className = 'cue' + (!g.broad && !empty && scroll.first > 0 ? ' is-on' : '');
    cueR.className = 'cue' + (!g.broad && !empty && scroll.first + g.vis < n ? ' is-on' : '');

    ax = g.x + 16 + anchor * g.pitch - off;
    if (hs.mode === 'arrange' && !hs.lifted && (hs.zone === 'tiles' || hs.zone === 'act') && focusItem && focusItem.kind !== 'add') {
      s = hs.arr.slots[anchor];
      label = (s.removed ? 'Restore ' : 'Remove ') + app(s.id).name; width = actionWidth(label);
      ax = clamp(ax + (g.tw - width) / 2, 112, 1808 - width);
      setHTML(dockAction, '<span>' + esc(label) + '</span>');
      dockAction.className = 'dock-action is-on' + (hs.zone === 'act' ? ' is-focus' : '');
      dockAction.style.width = width + 'px';
      dockAction.style.transform = 'translate3d(' + ax + 'px,0,0)';
      attrs(dockAction, 'act', anchor, 'arrange.' + (s.removed ? 'restore.' : 'remove.') + s.id);
    } else {
      dockAction.className = 'dock-action';
      dockAction.removeAttribute('data-z'); dockAction.removeAttribute('data-action');
    }
    setHTML(dockEmpty, empty ? '<p>No apps on Home</p><button type="button" tabindex="-1" class="btn' + (hs.zone === 'empty' ? ' is-focus' : '') + '" data-z="empty" data-i="0" data-action="home.add-apps">' + icon('plus') + '<span>Add apps</span></button>' : '');
  }

  function photoModeTransition(compact) {
    if (photoMode !== null && photoMode !== compact) {
      var ghost = phScene.cloneNode(true), token = ++photoTransitionToken;
      ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(ghost.querySelectorAll('[id],[data-action],[data-z]'), function (el) {
        el.removeAttribute('id'); el.removeAttribute('data-action'); el.removeAttribute('data-z');
      });
      ghost.className = 'ph-scene ph-ghost';
      phScene.parentNode.appendChild(ghost);
      phScene.className = 'ph-scene ph-incoming';
      setTimeout(function () {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (token === photoTransitionToken) phScene.className = 'ph-scene';
      }, 180);
    }
    photoMode = compact;
  }
  /* Each plate keeps a stationary, stage-registered field while its opacity changes.
     Reuse the hidden group for the next label; never animate plate width or position. */
  function renderPhotoPlate(id, width, height, y, state) {
    var key = id + '|' + width + '|' + height + '|' + y, plateEl, fieldEl;
    if (key !== photoPlateKey) {
      phPlates[photoPlateIndex].className = phPlates[photoPlateIndex].className.replace(' is-current', '') + ' is-outgoing';
      photoPlateIndex = 1 - photoPlateIndex;
      plateEl = phPlates[photoPlateIndex]; fieldEl = phFields[photoPlateIndex];
      plateEl.className = 'ph-plate is-preparing';
      plateEl.style.width = width + 'px'; plateEl.style.height = height + 'px';
      plateEl.style.transform = 'translate3d(0,' + y + 'px,0)';
      fieldTransform(fieldEl, 112, y, width, height);
      plateEl.offsetWidth; // Establish zero opacity before the incoming crossfade.
      photoPlateKey = key;
    }
    fieldTransform(phFields[photoPlateIndex], 112, y, width, height);
    phPlates[photoPlateIndex].className = 'ph-plate is-current' + (state ? ' ' + state : '');
  }
  function fieldTransform(el, x, y, width, height) {
    el._placement = { x: x, y: y, width: width, height: height };
    el.style.transformOrigin = (x + width / 2) + 'px ' + (y + height / 2) + 'px';
    el.style.transform = 'translate3d(' + (-x) + 'px,' + (-y) + 'px,0)' + (S.c.bg === 'photo' && S.c.material === 'tint' && !REDUCED_MOTION ? ' scale(1.04)' : '');
  }
  function renderList(hs) {
    var items = hs.items, n = items.length, compact = hs.mode === 'arrange', pitch = compact ? PH_COMPACT_PITCH : PH_PITCH;
    var anchor = clamp(hs.i, 0, Math.max(0, n - 1)), first, off, width, slot, y, s, label, aw, plateState;
    var rowFocus = hs.zone === 'apps' || hs.zone === 'tiles', remembered = hs.zone === 'util' || hs.zone === 'act' || hs.zone === 'ctl';
    photoModeTransition(compact);
    if (compact) {
      first = clamp(scroll.photoArrange, anchor - 7, anchor - 1);
      first = clamp(first, 0, Math.max(0, n - PH_COMPACT_VISIBLE));
      scroll.photoArrange = first;
    } else {
      first = clamp(scroll.photo, anchor - 3, anchor - 1);
      first = clamp(first, 0, Math.max(0, n - PH_FULL));
      scroll.photo = first;
    }
    off = first * pitch; slot = anchor - first;
    width = items[anchor] ? listPlateWidth(items[anchor].id, compact) : 360;
    phList.className = 'ph-list' + (compact ? ' is-compact' : '');
    phList.style.height = PH_HEIGHT + 'px';
    phRows.style.top = (compact ? 72 : 148) + 'px';
    keyed(phRows, items, function (row, it, i) {
      var typography = photoLabel(it.id, compact), focus = rowFocus && i === anchor, lifted = hs.lifted && i === anchor, markImage, body = '';
      setContent(row, it.id + '|' + typography.size + '|' + S.c.bg + '|' + S.c.apps + '|' + homeFont(), function () {
        if (S.c.apps !== 'text') body += appMark(app(it.id), S.c.apps === 'icons' ? compact ? 64 : 88 : compact ? 60 : 84, S.c.apps === 'icons' ? compact ? 64 : 88 : compact ? 44 : 64, S.c.apps === 'icons' ? compact ? 52 : 72 : compact ? 42 : 54);
        if (S.c.apps !== 'icons') body += '<span class="ph-name" style="font-size:' + typography.size + 'px;top:' + typography.top + 'px">' + esc(app(it.id).name) + '</span>';
        else body += portTag(app(it.id));
        return '<span class="ph-group">' + body + '</span><span class="ph-move ph-move-up">' + icon('up') + '</span><span class="ph-move ph-move-down">' + icon('down') + '</span>';
      });
      markImage = row.querySelector('.mark img');
      if (markImage) {
        markImage.onerror = function () { this.style.visibility = 'hidden'; };
        if (markImage.complete && !markImage.naturalWidth) markImage.style.visibility = 'hidden';
      }
      row.className = 'ph-row k-' + it.kind + (focus ? ' is-focus' : '') + (remembered && i === anchor ? ' is-sel' : '') + (lifted ? ' is-lifted' : '')
        + (lifted && i === 0 ? ' no-up' : '') + (lifted && i === n - 1 ? ' no-down' : '')
        + (it.kind === 'app' && S.press === it.id ? ' is-press' : '');
      row.style.width = (compact ? listPlateWidth(it.id, compact) : 1200) + 'px'; row.style.height = pitch + 'px';
      row.style.transform = 'translate3d(0,' + (i * pitch) + 'px,0)';
      row.setAttribute('role', 'button'); row.setAttribute('aria-label', app(it.id).name);
      attrs(row, compact ? 'tile' : 'app', i, compact ? 'arrange.' + (it.kind === 'ph' ? 'placeholder.' : 'tile.') + it.id : 'home.app.' + it.id);
    });
    phRows.style.transform = 'translate3d(0,' + (-off) + 'px,0)';
    y = (compact ? PH_COMPACT_TOP + 2 : PH_TOP + 1) + slot * pitch;
    plateState = !n || hs.zone === null ? '' : hs.lifted ? 'on-lift' : S.c.focus !== 'type' && rowFocus ? 'on-focus' : S.c.focus !== 'type' && remembered ? 'on-sel' : '';
    renderPhotoPlate(items[anchor] ? items[anchor].id : '', width, compact ? 88 : 134, y, plateState);
    if (compact && !hs.lifted && (hs.zone === 'tiles' || hs.zone === 'act') && items[anchor]) {
      s = hs.arr.slots[anchor]; label = (s.removed ? 'Restore ' : 'Remove ') + app(s.id).name; aw = actionWidth(label);
      setHTML(phAction, '<span>' + esc(label) + '</span>');
      phAction.className = 'ph-action is-on' + (hs.zone === 'act' ? ' is-focus' : '');
      phAction.style.width = aw + 'px';
      phAction.style.transform = 'translate3d(' + (112 + width + 24) + 'px,' + (PH_COMPACT_TOP + slot * pitch + 12) + 'px,0)';
      attrs(phAction, 'act', anchor, 'arrange.' + (s.removed ? 'restore.' : 'remove.') + s.id);
    } else { phAction.className = 'ph-action'; phAction.removeAttribute('data-z'); phAction.removeAttribute('data-action'); }
    phEmpty.className = 'ph-empty' + (!compact && !n ? ' is-on' : '');
    setHTML(phEmpty, !compact && !n ? '<p>No apps on Home</p><button type="button" tabindex="-1" class="btn' + (hs.zone === 'empty' ? ' is-focus' : '') + '" data-z="empty" data-i="0" data-action="home.add-apps">' + icon('plus') + '<span>Add apps</span></button>' : '');
  }

  /* Sheets: a frame is built once per view/mode; fill() updates its slots. Persistent
     scrollers let transforms animate. */
  function renderSheet(t, sheet) {
    var key;
    sheetEl.hidden = !(sheet || isSettingsDetail(t));
    sheetView.hidden = !sheet;
    if (sheet) sheetView.setAttribute('aria-modal', 'true');
    else sheetView.removeAttribute('aria-modal');
    sceneEl.setAttribute('aria-hidden', sheet || isSettingsDetail(t) ? 'true' : 'false');
    if (t.id === 'settings' || isSettingsDetail(t)) {
      var idle = idlePreview(t), name = S.c.bg === 'photo' ? displayedName(S.wallShown || S.c.wall) : VALUE_NAMES[S.c.bg];
      if (idle) name += ' · ' + S.c.brightness + '%';
      else if (t.id === 'settings' && t.f.id === 'wall') name += ' · ' + (wallIndex(S.c.wall) + 1) + ' of ' + WALLS.length;
      // The gallery shows the artwork title and position below the picture.
      setHTML(previewCaption, '<span>' + (idle ? 'Idle preview' : 'Home preview') + '</span>' + (t.id === 'wallpaper' ? '' : '<span>' + esc(name) + '</span>'));
    }
    if (!sheet) { sheetView.innerHTML = ''; sheetKey = ''; return; }
    key = t.id === 'settings' ? t.id : t.id + '|' + (t.mode || '') + '|' + (t.msg || '') + '|' + S.variant + '|' + S.c.bg;
    if (key !== sheetKey) {
      sheetView.innerHTML = FRAMES[t.id](t);
      sheetKey = key; slotEls = {};
      Array.prototype.forEach.call(sheetView.querySelectorAll('[data-slot]'), function (el) { slotEls[el.getAttribute('data-slot')] = el; });
    }
    FILLS[t.id](t, slotEls);
  }
  function renderAppearance(t) {
    appearanceEl.hidden = !isSettingsDetail(t);
    if (appearanceEl.hidden) { appearanceEl.removeAttribute('aria-modal'); return; }
    appearanceEl.setAttribute('aria-modal', 'true');
    appearanceRows.style.transform = '';
    if (t.id === 'wallpaper') { renderWallpaper(t); return; }
    V.appearance.norm(t);
    appearanceEl.className = 'appearance detail-' + t.group;
    appearanceRows.className = 'appearance-rows';
    appearanceTitle.textContent = t.group === 'device' ? 'HDMI ' + t.port : DETAIL_NAMES[t.group];
    var at = detailLocation(t), selected = at.item, error = S.lookError, status = '', hint;
    function command(item, inner, cls) {
      var radio = !!item.axis || item.checked !== undefined, applied = item.axis ? S.c[item.axis] === item.value : !!item.checked;
      var loading = !!(item.axis && S.pending && S.pending.target[item.axis] === item.value && S.pending.row === item.axis);
      return '<button type="button" tabindex="-1" class="setting-choice' + (cls ? ' ' + cls : '') + (t.f.action === item.action ? ' is-focus' : '') + (item.disabled ? ' is-disabled' : '') + (applied ? ' is-applied' : '') + (loading ? ' is-loading' : '') + '"'
        + (radio ? ' role="radio" aria-checked="' + !!applied + '"' : '') + ' aria-label="' + esc(item.aria || (item.axis && item.value === 'both' ? 'Icons and text' : item.label)) + '" aria-disabled="' + !!item.disabled + '" aria-busy="' + loading + '"'
        + ' data-z="detail" data-i="0" data-id="' + item.action + '" data-action="' + item.action + '">' + inner
        + (radio ? '<span class="setting-tick" aria-hidden="true">' + (applied ? icon('check') : '') + '</span>' : '') + '</button>';
    }
    setHTML(appearanceBack, command({ action: 'settings.back', label: parentName(t) }, icon('left') + '<span>' + parentName(t) + '</span>', 'setting-back'));
    setHTML(appearanceRows, detailSections(t).map(function (section) {
      return '<section class="setting-section' + (section.items.every(function (item) { return item.disabled; }) ? ' is-inactive' : '') + (section.horizontal ? ' is-horizontal' : '') + ' section-' + section.id + '">'
        + (section.title ? '<h3 class="setting-label" id="setting-' + section.id + '">' + section.title + '</h3>' : '')
        + '<div class="setting-options"' + (section.items[0].axis || section.items[0].checked !== undefined ? ' role="radiogroup" aria-label="' + esc(section.title || LOOK_NAMES[section.id] || DETAIL_NAMES[t.group]) + '"' : '') + '>'
        + section.items.map(function (item) {
          var swatch = item.axis === 'bg', body = '';
          if (item.compact) return command(item, '<span class="setting-name">' + esc(item.label) + '</span>', 'is-compact');
          if (swatch || item.thumbnail) body += item.value === 'light' || item.value === 'dark'
            ? '<span class="setting-swatch swatch-' + item.value + '" aria-hidden="true"></span>'
            : '<img class="setting-swatch" src="' + esc(liveArt && !liveArt.image.hidden ? liveArt.image.src : WP + S.c.wall + '-thumb.jpg') + '" alt="">';
          if (item.mark) body += '<span class="setting-mark" aria-hidden="true">' + markHtml(item.mark, 48, 36, 32) + '</span>';
          body += '<span class="setting-copy"><span class="setting-name">' + esc(item.label) + '</span>'
            + (item.description ? '<span class="setting-description">' + esc(item.description) + '</span>' : '') + '</span>';
          if (!item.axis && item.checked === undefined) body += icon('right', 'setting-forward');
          return command(item, body, item.description ? 'has-description' : '');
        }).join('') + '</div>'
        + (section.reason ? '<p class="setting-reason">' + esc(section.reason) + '</p>' : '') + '</section>';
    }).join(''));
    // When a group is taller than the panel (e.g. the Serif frame group with
    // Lighting and Light tone added), scroll it so the focused row stays visible.
    var focusEl = appearanceRows.querySelector('.setting-choice.is-focus');
    var sectionEl = focusEl && focusEl.closest ? focusEl.closest('.setting-section') : null;
    var scroll = 0;
    if (sectionEl) {
      var band = 1080 - appearanceRows.offsetTop - 56, sTop = sectionEl.offsetTop, sBot = sTop + sectionEl.offsetHeight;
      if (sBot > band) scroll = sBot - band;
      if (sTop - scroll < 0) scroll = sTop;
    }
    appearanceRows.style.transform = scroll ? 'translate3d(0,' + (-scroll) + 'px,0)' : '';
    if (S.pending) status = '<p>Loading ' + esc(S.pending.row === 'font' ? FONTS[S.pending.target.font].name : 'your choice') + '…</p><p>Back cancels this change.</p>';
    else if (error) {
      status = '<p class="setting-error">' + (error.type === 'save' ? 'Couldn’t save this change.' : error.type === 'font' ? 'Couldn’t load ' + esc(FONTS[error.font].name) + '.' : 'Couldn’t load this appearance.') + ' Your current choice is kept.</p>'
        + command({ action: 'settings.retry', label: 'Try again' }, '<span>Try again</span>', 'setting-retry');
    }
    setHTML(appearanceStatus, status);
    hint = selected.disabled ? '' : selected.action === 'settings.back' ? 'Return to ' + parentName(t) : selected.action === 'settings.retry' ? 'Retry this change' : selected.axis ? 'Apply selected setting'
      : selected.checked !== undefined ? 'Use this device type' : selected.action.indexOf('inputs.device.') === 0 ? 'Choose what is connected' : selected.action.indexOf('input.') === 0 ? 'Switch to this input' : selected.action === 'background.wallpaper' ? 'Choose a wallpaper' : selected.action === 'background.rotation' ? 'Choose a rotation interval' : 'Open on the TV';
    setHTML(appearanceDesc, hint ? '<span class="remote-key">OK</span><span>' + esc(hint) + '</span>' : '');
  }
  function renderWallpaper(t) {
    V.wallpaper.norm(t);
    appearanceEl.className = 'appearance detail-wallpaper';
    appearanceTitle.textContent = 'Wallpaper';
    appearanceRows.className = 'appearance-rows wallpaper-picker';
    setHTML(appearanceBack, '<button type="button" tabindex="-1" class="setting-choice setting-back' + (t.f.zone === 'back' ? ' is-focus' : '') + '" data-z="wall-back" data-action="wallpaper.back">' + icon('left') + '<span>' + t.parent + '</span></button>');
    setHTML(appearanceRows, '<div class="wallpaper-edge wallpaper-before" aria-hidden="true">' + icon('up') + '</div><div class="wallpaper-list" role="radiogroup" aria-label="Wallpaper"><div class="wallpaper-rows"></div></div><div class="wallpaper-edge wallpaper-after" aria-hidden="true">' + icon('down') + '</div>');
    var rows = appearanceRows.querySelector('.wallpaper-rows'), shown = wall(S.wallShown) || wall(S.c.wall), candidate = WALLS[t.i], status, note, hint;
    keyed(rows, WALLS.map(function (w) { return { key: w.id, wall: w }; }), function (row, item, i) {
      var visible = i >= t.top && i < t.top + WALL_VISIBLE, w = item.wall, image;
      setContent(row, w.id + '|' + visible, function () { return '<span class="wallpaper-thumb">' + (visible ? '<img src="' + WP + w.id + '-thumb.jpg" alt="">' : '') + '</span><span class="setting-copy"><span class="setting-name">' + esc(w.name) + '</span></span><span class="setting-tick" aria-hidden="true"></span>'; });
      row.className = 'setting-choice wallpaper-choice' + (t.f.zone === 'photo' && t.i === i ? ' is-focus' : '') + (w.id === S.c.wall ? ' is-applied' : '');
      row.style.transform = 'translate3d(0,' + (i * WALL_ROW) + 'px,0)'; row.style.visibility = visible ? 'visible' : 'hidden';
      row.setAttribute('role', 'radio'); row.setAttribute('tabindex', '-1'); row.setAttribute('aria-label', w.name);
      row.setAttribute('aria-checked', String(w.id === S.c.wall)); row.setAttribute('aria-posinset', String(i + 1)); row.setAttribute('aria-setsize', String(WALLS.length));
      row.setAttribute('aria-busy', String(t.previewDue === w.id || S.wallPending === w.id));
      attrs(row, 'wall-choice', i, 'wallpaper.choose.' + w.id);
      setHTML(row.querySelector('.setting-tick'), w.id === S.c.wall ? icon('check') : '');
      image = row.querySelector('img');
      if (image && !image._wallBound) {
        image._wallBound = true;
        image.onerror = function () { this.parentNode.className = 'wallpaper-thumb is-missing'; };
        if (image.complete && !image.naturalWidth) image.onerror();
      }
    });
    rows.style.transform = 'translate3d(0,' + (-t.top * WALL_ROW) + 'px,0)';
    appearanceRows.querySelector('.wallpaper-before').className = 'wallpaper-edge wallpaper-before' + (t.top > 0 ? ' is-on' : '');
    appearanceRows.querySelector('.wallpaper-after').className = 'wallpaper-edge wallpaper-after' + (t.top + WALL_VISIBLE < WALLS.length ? ' is-on' : '');
    note = t.previewDue ? 'Preparing ' + candidate.name + '…' : S.wallPending ? (t.applyPending ? 'Applying ' : 'Loading ') + candidate.name + '…' : shown.id === S.c.wall ? 'Applied' : 'Preview';
    if (t.failedId) note = S.err ? 'Couldn’t save ' + wall(t.failedId).name + '.' : 'Couldn’t load ' + wall(t.failedId).name + '.';
    status = '<p class="wallpaper-preview-name"><span>' + esc(shown.name) + '</span><span class="wallpaper-count">' + (wallIndex(shown.id) + 1) + ' of ' + WALLS.length + '</span></p><p class="wallpaper-preview-state' + (t.failedId ? ' setting-error' : '') + '">' + esc(note) + '</p>';
    if (t.failedId) status += '<button type="button" tabindex="-1" class="setting-choice setting-retry' + (t.f.zone === 'retry' ? ' is-focus' : '') + '" data-z="wall-retry" data-action="wallpaper.retry">Try again</button>';
    setHTML(appearanceStatus, status);
    hint = t.f.zone === 'back' ? 'Return to ' + t.parent : t.f.zone === 'retry' ? 'Retry this photo' : 'Apply selected photo';
    if (t.f.zone === 'photo' && candidate.id === S.c.wall && !S.pending && !t.failedId) hint = '';
    setHTML(appearanceDesc, hint ? '<span class="remote-key">OK</span><span>' + hint + '</span>' : '');
  }
  /* Keep the retry or membership state on the focused control. The stage-level line
     shares its position without changing the control's identity or key behaviour. */
  function renderFocusStatus(t) {
    if (isSettingsDetail(t) || t.id === 'settings') { focusStatus.className = 'focus-status'; return; }
    var root = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl, active = root.querySelectorAll('.is-focus[data-action]'), target = null, text = S.err ? 'Not saved. OK tries again.' : '', i, r, sr, scale, x, y, w, action, solid, photoRow = false, photoFree = false;
    Array.prototype.forEach.call(stage.querySelectorAll('.has-local-status'), function (el) { el.className = el.className.replace(/\s+has-local-status/g, ''); });
    for (i = 0; i < active.length; i++) if (renderedAction(active[i])) { target = active[i]; break; }
    if (!text && t.id === 'arrange' && (t.f.zone === 'act' || t.f.zone === 'tiles')) {
      var slot = t.slots[t.f.i];
      if (slot && !slot.removed && t.f.zone === 'act' && S.c.home.length === 1) text = LAST;
    }
    if (!text && S.note === LAST && t.id === 'arrange') text = LAST;
    if (!target || !text) { focusStatus.className = 'focus-status'; return; }
    if (target.parentNode === utilsEl && utilsEl.className.indexOf('is-icons') >= 0) { renderUtilFocusLabel(target); focusStatus.className = 'focus-status'; return; }
    // Photo action pills stay on one line; the header already carries this status.
    if (S.c.layout === 'list' && t.id === 'arrange' && !t.lifted && (t.f.zone === 'act' || t.f.zone === 'tiles')) { focusStatus.className = 'focus-status'; return; }
    photoRow = S.c.layout === 'list' && target.className.indexOf('ph-row') >= 0;
    if (photoRow && phAction.className.indexOf('is-on') >= 0) target = phAction;
    else if (photoRow) photoFree = true;
    target.className += ' has-local-status';
    action = target.getAttribute('data-action');
    r = target.getBoundingClientRect(); sr = stage.getBoundingClientRect(); scale = sr.width / 1920 || 1;
    x = (r.left - sr.left) / scale; y = (r.top - sr.top) / scale; w = r.width / scale;
    if (photoFree) { x = 112 + parseFloat(phPlates[photoPlateIndex].style.width) + 24; y += (r.height / scale - 28) / 2; w = 400; }
    else if (action.indexOf('home.app.') === 0 || action.indexOf('arrange.tile.') === 0 || action.indexOf('arrange.placeholder.') === 0) y += 171;
    else if (action.indexOf('apps.order.') === 0) y += 86;
    else if (action.indexOf('apps.toggle.') === 0 || action.indexOf('apps.add.') === 0) y += 164;
    else if (action.indexOf('layout.') === 0) y += 54;
    else y += action.indexOf('arrange.remove.') === 0 || action.indexOf('arrange.restore.') === 0 ? 43 : 40;
    solid = /(?:^|\s)(?:u|btn|er-rm|dock-action|set-row|ph-action)(?:\s|$)/.test(target.className) && target.parentNode !== utilsEl && target.parentNode.className.indexOf('s-head') < 0;
    if (target === phAction && target.className.indexOf('is-focus') < 0) solid = false;
    focusStatus.className = 'focus-status is-on' + (solid ? ' dark-ink' : '') + (photoFree ? ' photo-status' : '');
    focusStatus.textContent = text;
    focusStatus.style.left = clamp(x + 8, 112, 1808 - Math.min(w - 16, 800)) + 'px';
    focusStatus.style.top = clamp(y, 72, 988) + 'px';
    focusStatus.style.width = Math.min(w - 16, 800) + 'px';
  }
  function headButtons(list, fi, prefix) {
    return list.map(function (b, i) {
      return '<button type="button" tabindex="-1" class="btn' + (i === fi ? ' is-focus' : '') + (b[2] ? ' ' + b[2] : '') + '" data-z="head" data-i="' + i + '" data-action="' + prefix + '.' + b[0] + '" aria-label="' + esc(b[0] === 'undo' ? undoCaption() : b[1]) + '">' + (b[3] ? icon(b[3]) : '') + '<span>' + b[1] + '</span></button>';
    }).join('');
  }
  var FRAMES = {
    apps: function () {
      return '<h2 class="s-title" data-slot="title"></h2><p class="s-sub" data-slot="sub"></p><div class="s-head" data-slot="head"></div>'
        + '<div class="grid-view" data-slot="view"><div class="grid-in" data-slot="grid"></div></div>'
        + '<div class="row-cue grid-before" data-slot="before" aria-hidden="true">' + icon('up') + '</div><div class="row-cue grid-after" data-slot="after" aria-hidden="true">' + icon('down') + '</div>';
    },
    editor: function () {
      return '<h2 class="s-title">Apps on Home</h2><p class="s-sub" data-slot="sub"></p><div class="s-head" data-slot="head"></div>'
        + '<p class="s-label z-home" data-slot="lh"></p><p class="s-label z-other">Not on Home</p>'
        + '<div class="ed-home" data-slot="home"></div><div class="ed-order-break" data-slot="break">Then scroll</div><div class="ed-other-view" data-slot="ov"><div class="ed-other" data-slot="other"></div></div><div class="ed-origin" data-slot="origin"></div>'
        + '<div class="row-cue editor-before" data-slot="otherBefore" aria-hidden="true">' + icon('up') + '</div><div class="row-cue editor-after" data-slot="otherAfter" aria-hidden="true">' + icon('down') + '</div>';
    },
    settings: function () {
      return '<h2 class="s-title">Settings</h2>'
        + '<nav class="settings-head" aria-label="Settings actions" data-slot="head"></nav>'
        + '<div class="settings-overview"><div class="settings-track" data-slot="list"></div></div>'
        + '<div class="settings-help" data-slot="help" aria-live="polite"></div>';
    },
    message: function (t) {
      var m = messageContent(t);
      return '<h2 class="msg-title">' + esc(m.title) + '</h2><p class="msg-line">' + esc(m.line) + '</p><p class="msg-note">' + esc(m.note) + '</p><div class="msg-acts" data-slot="acts"></div>';
    }
  };
  function gridTileHtml(id) {
    var a = app(id), state = onHome(id) ? badge(true) + '<span>On Home</span>' : '';
    return '<span class="panel-content">' + appMark(a, 120, 72, 58) + '<span class="label">' + esc(a.name) + '</span></span><span class="state">' + state + '</span>';
  }
  var FILLS = {
    apps: function (t, el) {
      var f = t.f, items = appsItems(), n = items.length, rows = Math.ceil(n / COLS), vis = 3, row = Math.floor(f.i / COLS);
      setHTML(el.title, 'All apps');
      setHTML(el.sub, esc(catalog.loading ? 'Loading installed apps…' : catalog.error || (!n ? 'No installed apps found.' : '')));
      setHTML(el.head, headButtons(appsHead(), f.zone === 'head' ? 0 : -1, 'apps'));
      el.head.className = 's-head' + (f.zone === 'head' ? ' is-awake' : '');
      if (f.zone === 'grid') { if (row < t.top) t.top = row; if (row > t.top + vis - 1) t.top = row - vis + 1; }
      t.top = clamp(t.top, 0, Math.max(0, rows - vis));
      keyed(el.grid, items.map(function (id) { return { key: id, id: id }; }), function (tile, it, i) {
        var focus = f.zone === 'grid' && i === f.i;
        setContent(tile, [it.id, app(it.id).name, onHome(it.id)].join('|'), function () { return gridTileHtml(it.id); });
        tile.className = 'gt' + (focus ? ' is-focus' : '');
        tile.style.transform = 'translate3d(' + ((i % COLS) * GRID_COL) + 'px,' + (Math.floor(i / COLS) * GRID_ROW) + 'px,0)';
        tile.setAttribute('role', 'button'); tile.setAttribute('aria-label', app(it.id).name);
        attrs(tile, 'grid', i, 'apps.open.' + it.id);
      });
      el.grid.style.transform = 'translate3d(0,' + (-t.top * GRID_ROW) + 'px,0)';
      el.view.className = 'grid-view' + (t.top > 0 ? ' more-before' : '') + (rows - t.top > vis ? ' more-after' : '');
      el.before.className = 'row-cue grid-before' + (t.top > 0 ? ' is-on' : '');
      el.after.className = 'row-cue grid-after' + (rows - t.top > vis ? ' is-on' : '');
    },
    editor: function (t, el) {
      var f = t.f, H = t.lifted ? t.lifted.order : S.c.home, layout = otherLayout(), list = otherList(), full = S.c.home.length >= CAP;
      var entries = layout.entries, ys = layout.ys, y = layout.height, yf, minTop, maxTop = 0, rowEnd, before = false, afterRows = false;
      var hint = catalog.error ? catalog.error : catalog.loading ? 'Loading installed apps…' : f.zone === 'head' && f.h === 0 ? undoCaption() : f.zone === 'home' && f.part === 'remove' ? (H.length <= 1 ? LAST : app(H[f.i]).name + (isInput(app(H[f.i])) ? ' stays in Inputs.' : ' stays installed.')) : '';
      setHTML(el.sub, editStatus(hint, t.lifted ? 'Moving ' + app(t.lifted.id).name + '. OK places it, Back puts it back.' : ''));
      setHTML(el.head, headButtons([['undo', 'Undo', S.undo.length ? '' : 'is-idle', 'undo'], ['done', 'Done', '', 'check']], f.zone === 'head' ? f.h : -1, 'editor'));
      el.head.className = 's-head' + (f.zone === 'head' ? ' is-awake' : '');
      setHTML(el.lh, 'On Home <span class="s-count">' + S.c.home.length + ' of ' + CAP + '</span>');
      el['break'].className = 'ed-order-break' + (H.length > editorCut() ? ' is-on' : '');
      el['break'].style.top = (264 + editorCut() * ED_ROW) + 'px';

      keyed(el.home, H.map(function (id) { return { key: id, id: id }; }), function (row, it, i) {
        var a = app(it.id), here = f.zone === 'home' && i === f.i, lifted = !!t.lifted && i === f.i;
        setContent(row, it.id, function () { return '<div class="er-name" role="button"><span class="panel-content"><span class="er-num"></span>' + smallMark(a) + '<span class="er-text">' + esc(a.name) + '</span><span class="er-move">' + icon('updown') + '</span></span></div><div class="er-rm" role="button"><span></span></div>'; });
        row.className = 'er' + (here ? ' is-active' : '') + (lifted ? ' is-lifted' : '');
        row.style.transform = 'translate3d(' + (lifted ? 16 : 0) + 'px,' + editorHomeY(i) + 'px,0)';
        row.querySelector('.er-num').textContent = String(i + 1);
        row.firstChild.className = 'er-name' + (here && (f.part === 'name' || lifted) ? ' is-focus' : '');
        row.lastChild.className = 'er-rm' + (here && f.part === 'remove' && !lifted ? ' is-focus' : '') + (H.length <= 1 ? ' is-limit' : '');
        row.lastChild.firstChild.textContent = H.length <= 1 ? LAST : 'Remove from Home';
        attrs(row.firstChild, 'name', i, 'editor.move.' + it.id);
        attrs(row.lastChild, 'remove', i, 'editor.remove.' + it.id);
      });
      el.origin.className = 'ed-origin' + (t.lifted && t.lifted.from !== f.i ? ' is-on' : '');
      if (t.lifted) el.origin.style.transform = 'translate3d(0,' + (264 + editorHomeY(t.lifted.from) + 16) + 'px,0)';

      if (f.zone === 'other' && ys.length) {
        yf = ys[f.j] - (layout.headed[f.j] ? ED_SEP : 0);
        if (yf < t.top) t.top = yf;
        if (ys[f.j] + 72 > t.top + ED_VIEW) {
          minTop = ys[f.j] + 72 - ED_VIEW;
          entries.some(function (it) { if (it.y < minTop) return false; t.top = it.y; return true; });
        }
      }
      entries.some(function (it) { if (it.y < Math.max(0, y - ED_VIEW)) return false; maxTop = it.y; return true; });
      t.top = clamp(t.top, 0, maxTop);
      keyed(el.other, entries, function (row, it) {
        var j, focus, a;
        row.style.transform = 'translate3d(0,' + it.y + 'px,0)';
        rowEnd = it.y + (it.sep ? ED_SEP : 72);
        row.style.visibility = it.y >= t.top && rowEnd <= t.top + ED_VIEW ? 'visible' : 'hidden';
        before = before || it.y < t.top; afterRows = afterRows || rowEnd > t.top + ED_VIEW;
        if (it.sep) { setContent(row, 'sep|' + it.sep, function () { return esc(it.sep); }); row.className = 'eo-sep'; return; }
        j = list.indexOf(it.id); focus = f.zone === 'other' && j === f.j; a = app(it.id);
        setContent(row, it.id, function () { return '<span class="panel-content">' + smallMark(a) + '<span class="eo-text">' + esc(a.name) + '</span><span class="eo-verb"></span></span>'; });
        setHTML(row.querySelector('.eo-verb'), focus ? '<span class="verb' + (full ? ' is-off' : '') + '">' + (full ? 'Home is full' : 'Add to Home') + '</span>' : '');
        row.className = 'eo' + (focus ? ' is-focus' : '');
        row.setAttribute('role', 'button');
        attrs(row, 'other', j, 'editor.add.' + it.id);
      });
      el.other.style.transform = 'translate3d(0,' + (-t.top) + 'px,0)';
      el.ov.className = 'ed-other-view';
      el.otherBefore.className = 'row-cue editor-before' + (before ? ' is-on' : '');
      el.otherAfter.className = 'row-cue editor-after' + (afterRows ? ' is-on' : '');
    },
    settings: function (t, el) {
      V.settings.norm(t);
      var selected = SETTINGS_ROWS[settingsIndex(SETTINGS_ROWS, t.f.id)], error = S.lookError, help, hint, note;
      function step(row, n) {
        return '<button type="button" tabindex="-1" class="setting-step" data-z="step" data-i="' + n + '" data-id="' + row.key
          + '" aria-label="' + (n < 0 ? 'Previous ' : 'Next ') + esc(LOOK_NAMES[row.axis]) + '">' + icon(n < 0 ? 'left' : 'right') + '</button>';
      }
      setHTML(el.head, SETTINGS_HEAD.map(function (item) {
        return '<button type="button" tabindex="-1" class="settings-command' + (t.f.id === item.key ? ' is-focus' : '')
          + '" data-z="head" data-id="' + item.key + '" data-action="' + item.action + '">' + icon(item.icon) + '<span>' + item.label + '</span></button>';
      }).join(''));
      keyed(el.list, SETTINGS_ROWS, function (node, row) {
        var current = settingValue(row), enabled = settingEnabled(row.axis), label = LOOK_NAMES[row.axis], value;
        if (row.axis === 'wall') value = displayedName(current);
        else if (row.axis === 'mode' && current === 'open') value = 'On open';
        else if (row.axis === 'title') value = current === 'above' ? 'Above icon' : 'Below icon';
        else if (row.axis === 'idle' && current === '20') value = '20 seconds';
        else value = choice(row.axis, current).label;
        node.className = 'settings-line' + (row.axis === 'bg' ? ' starts-artwork' : '') + (row === selected ? ' is-current' : '') + (enabled ? '' : ' is-disabled');
        setHTML(node, '<button type="button" tabindex="-1" class="settings-group" data-z="row" data-id="' + row.key + '" data-action="settings.group.' + row.key
          + '" aria-label="' + esc(label + ', ' + value) + '"><span class="settings-group-name">' + esc(label) + '</span></button>'
          + '<div class="setting-value">' + step(row, -1) + '<span class="settings-group-value">' + esc(value) + '</span>' + step(row, 1) + '</div>');
        node.firstChild.className = 'settings-group' + (row === selected ? ' is-focus' : '');
        node.firstChild.disabled = !enabled;
        node.firstChild.setAttribute('aria-disabled', String(!enabled));
      });
      // Keep the focused row inside the panel: the serif list (with Lighting and
      // Light tone) is taller than the view, so scroll the track to follow focus.
      var cur = el.list.querySelector('.settings-line.is-current'), scroll = 0;
      if (cur) {
        var band = el.list.parentNode.clientHeight, maxScroll = Math.max(0, el.list.scrollHeight - band);
        var cTop = cur.offsetTop, cBot = cTop + cur.offsetHeight + 12, lastFocusable = true, after = cur.nextElementSibling;
        while (after) { if (after.className.indexOf('is-disabled') < 0) { lastFocusable = false; break; } after = after.nextElementSibling; }
        // On the last focusable row, scroll to the end so trailing disabled rows
        // (e.g. Idle brightness while Hide controls is Off) are still visible.
        if (lastFocusable) scroll = maxScroll; else if (cBot > band) scroll = cBot - band;
        if (scroll > maxScroll) scroll = maxScroll;
        if (cTop - scroll < 0) scroll = cTop;
      }
      el.list.style.transform = scroll ? 'translate3d(0,' + (-scroll) + 'px,0)' : '';
      if (error) help = '<span class="setting-error">' + (error.type === 'save' ? 'Couldn’t save.' : 'Couldn’t load this choice.') + '</span><span class="remote-key">OK</span>Try again';
      else if (S.pending) help = 'Loading… &nbsp; Back cancels this change.';
      else {
        hint = !selected ? (t.f.id === 'done' ? 'Return to Home' : 'Open') : selected.axis === 'wall' ? 'Browse artwork' : 'See options';
        help = '<span class="remote-key directions">' + icon('left') + icon('right') + '</span>' + (selected ? 'Adjust' : 'Move')
          + '<span class="remote-key">OK</span>' + hint;
        note = selected && settingNote(selected.axis);
        if (note) help += '<span class="setting-note">' + esc(note) + '</span>';
      }
      setHTML(el.help, help);
    },
    message: function (t, el) {
      setHTML(el.acts, messageContent(t).actions.map(function (a, i) {
        return '<button type="button" tabindex="-1" class="btn' + (i === t.f.b ? ' is-focus' : '') + '" data-z="act" data-i="' + i + '" data-action="message.' + a[0] + '"><span>' + a[1] + '</span></button>';
      }).join(''));
    }
  };

  /* ---------- Atomic appearance bundles ---------- */
  var wallToken = 0, committedBundle = null, reflowToken = 0, fontSwitchToken = 0;
  function registeredMaterial(id) { return S.c.bg === 'photo' && S.c.material === 'soft' && !!wall(id); }
  function matSrc(id, material) { return 'assets/materials/' + id + (material === 'soft' ? '-study-soft.jpg' : material === 'tint' ? '-field-clear.jpg' : '-field-frost.jpg'); }
  function fieldSrc(id, material) { return 'assets/materials/' + id + (material === 'soft' ? '-field-blur.jpg' : material === 'tint' ? '-field-clear.jpg' : '-field-frost.jpg'); }
  function makeImg(cls, src) { var im = document.createElement('img'); im.className = cls; im.alt = ''; im._src = src; im.src = src; return im; }
  function whenReady(im, done) {
    var fin = false, timer = setTimeout(function () { finish(!!(im.complete && im.naturalWidth)); }, document.hidden ? 20000 : 8000);
    function finish(ok) { if (fin) return; fin = true; clearTimeout(timer); done(ok); }
    function ready() {
      // Hidden TV prelaunch may suspend decode even after a valid image loads.
      if (document.hidden || !im.decode) { finish(true); return; }
      im.decode().then(function () { finish(true); }, function () { finish(!!(im.complete && im.naturalWidth)); });
    }
    if (im.complete) { if (im.naturalWidth) ready(); else finish(false); }
    else { im.onload = ready; im.onerror = function () { finish(false); }; }
  }
  function swapImg(k, im) { var old = IMG[k]; if (old === im) return; im.style.cssText = old.style.cssText; if (old.id) im.id = old.id; old.parentNode.replaceChild(im, old); IMG[k] = im; }
  function bundleKey(look) { return look.wall + '|' + look.material; }
  function loadBundle(look, token, done) {
    var imgs = { photo: makeImg('photo', WP + look.wall + '.jpg'), bg: makeImg('sheet-bg', WP + look.wall + '-panel.jpg') }, keys, left, allOk = true;
    imgs.mat = makeImg('mat-img', matSrc(look.wall, look.material));
    imgs.field = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.fieldAlt = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.utility = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    imgs.utilityAlt = makeImg('ph-field-img', fieldSrc(look.wall, look.material));
    keys = Object.keys(imgs); left = keys.length;
    keys.forEach(function (k) { whenReady(imgs[k], function (ok) {
      allOk = allOk && ok;
      if (--left || token !== wallToken) return;
      done(allOk ? { key: bundleKey(look), imgs: imgs } : null);
    }); });
  }
  function installBundle(bundle, look, previewOnly) {
    if (bundle) {
      Object.keys(bundle.imgs).forEach(function (k) { if (!previewOnly || k !== 'bg') swapImg(k, bundle.imgs[k]); });
      S.bundleKey = bundle.key;
    }
    S.shown = { bg: look.bg, wall: look.wall, material: look.material, font: look.font };
    phFields.concat(utFields).forEach(function (el) { var p = el._placement; if (p) fieldTransform(el, p.x, p.y, p.width, p.height); });
    S.wallShown = look.wall; S.wallPending = null; S.wallError = null;
  }
  function cleanPatch(patch) {
    var out = {}, k;
    if (!patch || typeof patch !== 'object') throw new Error('look needs an appearance patch');
    for (k in patch) if (patch.hasOwnProperty(k)) {
      if (k === 'wall') { if (!wall(patch[k])) throw new Error('Unknown wallpaper: ' + patch[k]); }
      else if (k === 'font') { if (!FONTS[patch[k]] || patch[k] !== 'manrope' && PRIVATE_FONTS.indexOf(patch[k]) < 0) throw new Error('Unavailable font: ' + patch[k]); }
      else if (!LOOK_VALUES[k] || LOOK_VALUES[k].indexOf(patch[k]) < 0) throw new Error('Invalid appearance value: ' + k);
      out[k] = patch[k];
    }
    return out;
  }
  function cancelLook() { wallToken++; S.pending = null; S.wallPending = null; S.lookError = null; }
  function setLook(patch, options) {
    var opts = options || {}, changes = cleanPatch(patch), target = lookOf(S.c), k, token, needs, needsFont, changed, loadedBundle = null, imageDone, fontDone, failed = false;
    for (k in changes) if (changes.hasOwnProperty(k)) target[k] = changes[k];
    changed = Object.keys(target).some(function (key) { return target[key] !== S.c[key]; });
    cancelLook(); S.err = null; token = wallToken;
    function finish(bundle) {
      var c = next(S.c.home.slice(), S.c.recent.slice()), fontChanged = target.font !== S.c.font, reflow = target.apps !== S.c.apps || target.controls !== S.c.controls || fontChanged, frame, fontFrame;
      Object.keys(target).forEach(function (key) { c[key] = target[key]; });
      if (opts.rotation) c.mode = opts.rotation;
      S.pending = null; S.wallPending = null;
      if (!opts.transient && changed && !write(c, 'Appearance')) { S.lookError = { type: 'save', patch: changes, row: opts.row || S.appearanceFocus, transient: false }; render(); syncRotation(); return; }
      if (opts.transient) S.c = c;
      if (reflow) { S.reflow = true; frame = ++reflowToken; }
      if (fontChanged) { S.fontSwitch = true; fontFrame = ++fontSwitchToken; }
      installBundle(bundle, target);
      if (bundle) committedBundle = bundle;
      if (opts.quick) {
        Object.keys(GROUP_AXIS).forEach(function (group) {
          var axis = GROUP_AXIS[group];
          if (changes[axis] !== undefined) S.detailFocus[group] = choice(axis, target[axis]).action;
        });
      }
      S.lookError = null; S.previewBundle = null;
      render(); syncRotation();
      if (reflow) window.requestAnimationFrame(function () { window.requestAnimationFrame(function () {
        if (frame !== reflowToken) return;
        S.reflow = false; stage.className = stage.className.replace(/\s+is-reflow/g, '');
      }); });
      if (fontChanged) setTimeout(function () {
        if (fontFrame !== fontSwitchToken) return;
        S.fontSwitch = false; stage.className = stage.className.replace(/\s+is-font-switch/g, '');
      }, REDUCED_MOTION ? 130 : 170);
    }
    function fail(type, reason) {
      if (token !== wallToken || failed) return;
      failed = true; S.pending = null; S.wallPending = null;
      if (type === 'load') S.wallError = target.wall;
      S.lookError = { type: type, reason: reason || null, patch: changes, row: opts.row || (type === 'font' ? 'font' : S.appearanceFocus), transient: !!opts.transient, wall: target.wall, font: target.font };
      if (type === 'font') log((opts.startup ? 'font fallback: ' : 'Font kept: ') + (opts.startup ? target.font : FONTS[S.c.font].name) + (opts.startup ? '' : ' (' + reason + ')'));
      if (type === 'font' && opts.startup && target.font !== 'manrope') { setLook({ font: 'manrope' }, { transient: true }); return; }
      render(); syncRotation();
    }
    function complete() {
      if (!imageDone || !fontDone || failed || token !== wallToken) return;
      if (document.hidden) { finish(loadedBundle); return; }
      window.requestAnimationFrame(function () { if (!failed && token === wallToken) finish(loadedBundle); });
    }
    needs = target.bg === 'photo' && S.bundleKey !== bundleKey(target) && (!S.shown || S.shown.bg !== 'photo' || target.wall !== S.c.wall || materialApplies(target));
    needsFont = !fontMetrics[target.font]; imageDone = !needs; fontDone = !needsFont;
    if (!needs && !needsFont) { finish(null); return; }
    S.pending = { patch: changes, target: target, row: opts.row || (needsFont ? 'font' : S.appearanceFocus), transient: !!opts.transient, preview: false, quick: !!opts.quick };
    function prepareImages() {
      if (token !== wallToken || failed) return;
      loadBundle(target, token, function (bundle) {
        if (!bundle) { fail('load'); return; }
        loadedBundle = bundle; imageDone = true; complete();
      });
    }
    if (needs) {
      S.wallPending = target.wall;
      if (opts.quick && opts.row === 'wall') setTimeout(prepareImages, WALL_DELAY);
      else prepareImages();
    }
    if (needsFont) ensureFont(target.font, function (ok, reason) {
      if (!ok) { fail('font', reason); return; }
      fontDone = true; complete();
    });
    render();
  }
  function showWall(id, done) {
    var target = lookOf(S.c), token;
    target.bg = 'photo'; target.wall = id;
    cancelLook(); token = wallToken; S.wallError = null;
    S.pending = { patch: { wall: id }, target: target, row: 'bg', preview: true, transient: false }; S.wallPending = id;
    loadBundle(target, token, function (bundle) {
      S.pending = null; S.wallPending = null;
      if (!bundle) { S.wallError = id; done(false); return; }
      S.previewBundle = bundle; installBundle(bundle, target, true); done(true);
    });
    render();
  }
  function restoreLook() {
    cancelLook(); S.previewBundle = null;
    if (S.c.bg === 'photo' && committedBundle && committedBundle.key === bundleKey(S.c)) installBundle(committedBundle, S.c);
    else if (S.c.bg !== 'photo' || S.bundleKey === bundleKey(S.c)) installBundle(null, S.c);
    else setLook({}, { transient: true });
  }

  /* ---------- Lifecycle and remote input ---------- */
  var idleTimer = 0, resting = false;
  function clearIdle() {
    clearTimeout(idleTimer); idleTimer = 0;
    if (!resting) return false;
    resting = false; sceneEl.classList.remove('is-resting');
    return true;
  }
  function wakeHome() {
    if (!clearIdle()) return false;
    syncIdle();
    return true;
  }
  function canRest() {
    return !document.hidden && top().id === 'home' && S.c.bg === 'photo' && S.c.idle !== 'off'
      && S.shown && S.shown.bg === 'photo' && !busy && !S.err && !S.lookError;
  }
  function restHome() {
    idleTimer = 0;
    if (!canRest() || S.pending) return;
    resting = true; sceneEl.classList.add('is-resting');
  }
  function syncIdle() {
    if (!canRest()) { if (idleTimer || resting) clearIdle(); return; }
    if (!resting && !idleTimer && !S.pending) idleTimer = setTimeout(restHome, Number(S.c.idle) * 1000);
  }
  var clockTimer = 0, rotationTimer = 0, activeSince = 0, activeMs = 0, rotationKey = '';
  function nextArtwork() {
    if (museumMode() && metWorks.length) {
      return metWorks[(metWorks.indexOf(wall(S.c.wall)) + 1) % metWorks.length].id;
    }
    return WALLS[(wallIndex(S.c.wall) + 1) % WALLS.length].id;
  }
  function rotationActive() { return !document.hidden && top().id === 'home' && S.c.bg === 'photo' && !S.pending && mode().min > 0; }
  function pauseRotation() {
    if (activeSince) { activeMs += Date.now() - activeSince; activeSince = 0; }
    clearTimeout(rotationTimer); rotationTimer = 0;
  }
  var museumDue = 0;
  function resetRotation() {
    pauseRotation(); activeMs = 0; rotationKey = ''; museumDue = 0;
    if (serifPreview) {
      try { localStorage.removeItem(KEY + '.due'); } catch (err) { /* Memory timer still works. */ }
    }
  }
  function museumDelay(interval) {
    var now = Date.now();
    if (!museumDue) {
      try { museumDue = Number(localStorage.getItem(KEY + '.due')); } catch (err) { museumDue = 0; }
      if (!museumDue || museumDue > now + interval) {
        museumDue = now + interval;
        try { localStorage.setItem(KEY + '.due', String(museumDue)); } catch (err) { /* Session only. */ }
      }
    }
    return museumDue - now;
  }
  function syncRotation() {
    var key = S.c.wall + '|' + S.c.mode;
    pauseRotation();
    if (key !== rotationKey) { activeMs = 0; rotationKey = key; }
    if (!rotationActive()) return;
    activeSince = Date.now();
    var interval = mode().min * QA.minuteMs;
    var delay = museumMode() ? museumDelay(interval) : interval - activeMs;
    rotationTimer = setTimeout(function () {
      if (museumMode()) museumDue = Date.now() + interval;
      pauseRotation(); activeMs = 0;
      if (rotationActive()) advanceArtwork();
    }, Math.max(10, delay));
  }
  function updateClock() {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    if (top().id === 'home' || top().id === 'settings' || isSettingsDetail(top())) renderCaption(top(), homeState(top()));
    clockTimer = setTimeout(updateClock, 60000 - (Date.now() % 60000) + 30);
  }
  function focusStage() { try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); } }
  function after() {
    norm(); var t = top();
    if (t.group === 'inputs' && t.refreshInputs && !t.loading && !document.hidden) { t.refreshInputs = false; loadInputs(t); }
    render(); syncRotation();
  }
  function refreshInputsOnReturn() { var t = top(); if (t.group === 'inputs' && !t.loading) t.refreshInputs = true; }
  function goScene(name) {
    FrameDevice.cancelSource();
    if (top().id === 'wallpaper') cancelWallpaperTimer(top());
    S.stack = [S.stack[0]]; S.stack[0].f.zone = 'apps'; clearSession(); restoreLook();
    if (name === 'apps') openApps();
    else if (name === 'settings') openSettings();
    else if (name === 'appearance') { openSettings(); top().f.id = 'background'; S.settingsFocus = 'background'; openAppearance('background'); }
    else if (name === 'editor') { openSettings(); openEditor('settings'); }
    after();
  }
  function fit() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'scale(' + scale + ')';
    stage.style.left = ((window.innerWidth - 1920 * scale) / 2) + 'px';
    stage.style.top = ((window.innerHeight - 1080 * scale) / 2) + 'px';
  }
  function renderedAction(el) {
    return el.getClientRects().length > 0 && window.getComputedStyle(el).visibility !== 'hidden';
  }
  function focusedAction() {
    var root = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl, els = root.querySelectorAll('.is-focus[data-action]'), i;
    for (i = 0; i < els.length; i++) if (renderedAction(els[i])) return els[i].getAttribute('data-action');
    return null;
  }
  function activate(action) {
    var root = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl, els = root.querySelectorAll('[data-action]'), i;
    if (action === 'appearance.bg' && top().id === 'appearance' && top().group === 'background') action = 'background.wallpaper';
    if (action === 'settings.appearance' && top().id === 'settings') action = 'settings.group.background';
    for (i = 0; i < els.length; i++) if (renderedAction(els[i]) && els[i].getAttribute('data-action') === action) { pointAt(els[i]); return true; }
    return false;
  }
  function pointAt(el) {
    var t = top(), v = V[t.id];
    if (wakeHome()) return;
    norm();
    if (v.point) v.point(t, el.getAttribute('data-z'), +el.getAttribute('data-i'), el.getAttribute('data-id'));
    norm();
    render();
    syncRotation();
  }

  utilsEl.addEventListener('mouseover', function (ev) {
    var b = ev.target, t = top(), z, i;
    if (resting || utilsEl.className.indexOf('quiet-utils') < 0 || t.lifted) return;
    while (b && b !== utilsEl && !(b.getAttribute && b.getAttribute('data-z'))) b = b.parentNode;
    if (!b || b === utilsEl || (ev.relatedTarget && b.contains(ev.relatedTarget))) return;
    z = b.getAttribute('data-z'); i = Number(b.getAttribute('data-i'));
    if ((t.id !== 'home' || z !== 'util') && (t.id !== 'arrange' || z !== 'ctl')) return;
    if (t.f.zone === z && t.f.u === i) return;
    t.f.zone = z; t.f.u = i;
    if (z === 'util') S.lastUtil = i;
    render();
  });
  stage.addEventListener('click', function (ev) {
    var el = ev.target;
    if (resting) { wakeHome(); return; }
    while (el && el !== stage && !(el.getAttribute && el.getAttribute('data-z'))) el = el.parentNode;
    focusStage();
    if (!el || el === stage) return;
    pointAt(el);
  });
  var heldKeys = {};
  document.addEventListener('keydown', function (ev) {
    var code = ev.keyCode, k = KEYS[code];
    if (code === 9) { ev.preventDefault(); return; }
    if (!k || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    ev.preventDefault();
    if (heldKeys[code]) return;
    if (resting || k === 'ok' || k === 'back') { if (ev.repeat) return; heldKeys[code] = true; }
    press(k);
  });
  document.addEventListener('keyup', function (ev) { delete heldKeys[ev.keyCode]; });
  window.addEventListener('blur', function () { heldKeys = {}; });
  window.addEventListener('focus', function () { wakeHome(); FrameDevice.cancelSource(); release(); refreshInputsOnReturn(); focusStage(); after(); updateClock(); });
  document.addEventListener('visibilitychange', function () {
    heldKeys = {};
    if (document.hidden) { wakeHome(); FrameDevice.cancelSource(); pauseRotation(); clearTimeout(clockTimer); }
    else {
      release();
      if (S.c.bg === 'photo' && !S.pending && !S.previewBundle && (!committedBundle || S.bundleKey !== bundleKey(S.c))) setLook({}, { transient: true, startup: true });
      refreshInputsOnReturn(); after(); updateClock(); focusStage();
    }
  });
  window.addEventListener('resize', fit);

  /* Readable browser checks use the real state and actions, without fake outcomes. */
  var NAV = { left: 'left', right: 'right', up: 'up', down: 'down', ok: 'ok', enter: 'ok', back: 'back', escape: 'back' };
  QA.state = function () {
    var out = serialise(S.c), t = top(), item = t.id === 'appearance' ? detailLocation(t).item : null;
    out.committed = S.c; out.shown = S.shown; out.pending = S.pending; out.view = t.id; out.selected = S.sel; out.resting = resting;
    out.focusAction = focusedAction(); out.writes = S.writes; out.failedWrites = S.failed; out.error = S.err;
    out.catalog = { loading: catalog.loading, loaded: catalog.loaded, error: catalog.error, ids: ALPHA.slice() };
    out.inputs = { loading: inputScan.loading, ids: INPUTS.slice() };
    out.fonts = { available: LOOK_VALUES.font.slice(), loaded: Object.keys(fontMetrics).filter(function (id) { return !fontMetrics[id].fallback; }), baselineFallback: !!(fontMetrics.manrope && fontMetrics.manrope.fallback), error: S.lookError && S.lookError.type === 'font' ? S.lookError : null };
    out.rotation = { activeMs: activeMs + (activeSince ? Date.now() - activeSince : 0), active: !!activeSince };
    out.draft = t.lifted ? { id: t.lifted.id, order: t.lifted.order.slice() } : null;
    out.settingsGroup = t.id === 'wallpaper' ? 'wallpaper' : t.id === 'appearance' ? t.group : null;
    out.focusedChoice = item && item.axis ? { axis: item.axis, value: item.value, action: item.action, disabled: item.disabled } : null;
    out.candidate = out.focusedChoice ? { axis: item.axis, value: item.value, action: item.action, pending: !!S.pending, pendingTarget: S.pending ? S.pending.target : null } : null;
    out.wallpaperPicker = t.id === 'wallpaper' ? { candidate: WALLS[t.i].id, applied: S.c.wall, shown: S.wallShown, pending: t.previewDue || S.wallPending,
      queuedApplying: !!t.applyPending, applyPending: t.applyPending, failed: t.failedId, zone: t.f.zone, top: t.top, visible: WALL_VISIBLE, backdrop: IMG.bg.src } : null;
    out.undo = S.undo.map(function (u) { return u.label; }); out.storageOk = storageOk;
    return JSON.parse(JSON.stringify(out));
  };
  QA.where = function () {
    var action = focusedAction(), active = stage.querySelectorAll('.is-focus[data-action]'), count = 0, name = '';
    Array.prototype.forEach.call(active, function (el) { if (renderedAction(el)) { count++; if (el.getAttribute('data-action') === action) name = el.getAttribute('aria-label') || el.textContent.replace(/\s+/g, ' ').trim(); } });
    return { view: top().id, settingsGroup: top().id === 'wallpaper' ? 'wallpaper' : top().id === 'appearance' ? top().group : null, focus: name, focusAction: action, focusCount: count, wallpaper: S.wallShown, zone: top().f.zone || null };
  };
  QA.ready = function () { return fontsReady && !S.pending && !!S.shown && S.shown.bg === S.c.bg && S.shown.wall === S.c.wall && S.shown.font === S.c.font; };
  QA.nav = function () { var keys = arguments.length === 1 && Array.isArray(arguments[0]) ? arguments[0] : Array.prototype.slice.call(arguments); keys.forEach(function (key) { if (!NAV[key]) throw new Error('Unknown key'); press(NAV[key]); }); return QA.state(); };
  QA.look = function (patch) { setLook(patch, {}); return QA.state(); };
  QA.scene = function (name) { if (['home', 'apps', 'settings', 'appearance', 'editor'].indexOf(name) < 0) throw new Error('Unknown view'); goScene(name); return QA.state(); };
  QA.activate = function (action) { return activate(action) ? QA.state() : null; };
  QA.actions = function () { var view = isSettingsDetail(top()) ? appearanceEl : sheetEl.hidden ? homeEl : sheetEl; return Array.prototype.filter.call(view.querySelectorAll('[data-action]'), renderedAction).map(function (el) { return el.getAttribute('data-action'); }); };

  /* ---------- Start ---------- */
  cueL.innerHTML = icon('left'); cueR.innerHTML = icon('right');
  initialise();
  setLook({}, { transient: true, startup: true });
  norm(); render(); fit(); focusStage(); updateClock(); syncRotation();
})();
