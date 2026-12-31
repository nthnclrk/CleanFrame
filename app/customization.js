/* global module */
/* Pure presentation preferences. App and HDMI identities are never changed. */
(function () {
  'use strict';
  var own = Object.prototype.hasOwnProperty;
  var builtin = [
    ['livetv', 'TV', 'Devices'], ['hdmi1', 'HDMI 1', 'Devices'], ['hdmi2', 'HDMI 2', 'Devices'],
    ['hdmi3', 'HDMI 3', 'Devices'], ['hdmi4', 'HDMI 4', 'Devices'], ['browser', 'Browser', 'Devices'],
    ['appletv', 'Apple TV', 'Brands'], ['applemusic', 'Apple Music', 'Brands'], ['netflix', 'Netflix', 'Brands'],
    ['youtube', 'YouTube', 'Brands'], ['primevideo', 'Prime Video', 'Brands'], ['disneyplus', 'Disney+', 'Brands'],
    ['spotify', 'Spotify', 'Brands'], ['stremio', 'Stremio', 'Brands'], ['hbomax', 'HBO Max', 'Brands'],
    ['tubi', 'Tubi', 'Brands'], ['espn', 'ESPN', 'Brands'], ['abciview', 'ABC iview', 'Brands'],
    ['sbs', 'SBS', 'Brands'], ['youtubetv', 'YouTube TV', 'Brands']
  ];
  var icons = builtin.map(function (row) { return { id: row[0], name: row[1], category: row[2] }; });
  var extra = typeof window !== 'undefined' && Array.isArray(window.FrameExtraIcons) ? window.FrameExtraIcons : [];
  extra.forEach(function (item) {
    if (item && /^custom-[a-z0-9-]+$/.test(item.id) && typeof item.name === 'string' &&
        ['Devices', 'Brands'].indexOf(item.category) >= 0 && !icons.some(function (i) { return i.id === item.id; })) {
      icons.push({ id: item.id, name: item.name, category: item.category });
    }
  });
  function iconId(id) { return typeof id === 'string' && icons.some(function (i) { return i.id === id; }); }
  function validId(id) { return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,160}$/.test(id) && ['constructor', 'prototype', '__proto__'].indexOf(id) < 0; }
  function name(value) {
    if (typeof value !== 'string') return '';
    return value.split('').filter(function (ch) {
      var code = ch.charCodeAt(0);
      return code >= 32 && (code < 127 || code > 159);
    }).join('').trim().slice(0, 40).trim();
  }
  function clean(value) {
    var out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    Object.keys(value).slice(0, 256).forEach(function (id) {
      var item = value[id], label, icon;
      if (!validId(id) || !item || typeof item !== 'object' || Array.isArray(item)) return;
      label = name(item.name);
      icon = iconId(item.icon) ? item.icon : '';
      if (label || icon) out[id] = { name: label, icon: icon };
    });
    return out;
  }
  function get(map, id) { return map && own.call(map, id) ? map[id] : { name: '', icon: '' }; }
  function change(map, id, patch) {
    var out = clean(map), old, label, icon;
    if (!validId(id)) return out;
    old = get(out, id);
    label = own.call(patch, 'name') ? name(patch.name) : old.name;
    icon = own.call(patch, 'icon') ? (iconId(patch.icon) ? patch.icon : '') : old.icon;
    if (label || icon) out[id] = { name: label, icon: icon };
    else delete out[id];
    return clean(out);
  }
  function display(app, map) {
    var item = get(map, app.id), result = {}, key;
    if (!item.name && !item.icon) return app;
    for (key in app) if (own.call(app, key)) result[key] = app[key];
    result.name = item.name || app.name;
    result.customIcon = item.icon;
    return result;
  }
  // Both planes share exactly the same focus geometry. Cancel and Clear
  // are separate header rows above the ten-column keyboard.
  var keyboardRows = [
    ['cancel'], ['clear'], '1234567890'.split(''), 'qwertyuiop'.split(''),
    'asdfghjkl,'.split(''), ['caps'].concat('zxcvbnm.'.split(''), ['delete']),
    ['symbols', 'cursor-left', 'cursor-right', 'space', '-', '_', 'save']
  ];
  var symbolRows = [
    keyboardRows[0], keyboardRows[1], keyboardRows[2],
    '!?\"\':;()[]'.split(''), 'àèéìòù&+/='.split(''),
    ['caps'].concat('#€$%*<>.'.split(''), ['delete']), keyboardRows[6]
  ];
  function keySpan(key) {
    return key === 'space' ? 3 : key === 'save' ? 2 : 1;
  }
  function keyStart(row, key) {
    var start = 0;
    for (var i = 0; i < key; i++) start += keySpan(keyboardRows[row][i]);
    return start;
  }
  // Preserve the actual column for vertical navigation, including header
  // actions and wide keys. Horizontal movement chooses a new anchor.
  function keyboardFocus(row, key, column) {
    var start = keyStart(row, key), span = keySpan(keyboardRows[row][key]);
    if (row < 2) return { r: row, c: key, column: column >= 0 && column < 10 ? column : row === 1 ? 8 : 0 };
    if (!(column >= start && column < start + span)) column = start + Math.floor((span - 1) / 2);
    return { r: row, c: key, column: column };
  }
  function moveKeyboard(f, direction) {
    var focus = keyboardFocus(f.r, f.c, f.column), row = focus.r, key = focus.c, i, start = 0;
    if (direction === 'left' || direction === 'right') {
      key = Math.max(0, Math.min(keyboardRows[row].length - 1, key + (direction === 'left' ? -1 : 1)));
      return key === focus.c ? focus : keyboardFocus(row, key);
    }
    if (direction !== 'up' && direction !== 'down') return focus;
    row = Math.max(0, Math.min(keyboardRows.length - 1, row + (direction === 'up' ? -1 : 1)));
    if (row === focus.r) return focus;
    if (row < 2) return keyboardFocus(row, 0, focus.column);
    for (i = 0; i < keyboardRows[row].length; i++) {
      start += keySpan(keyboardRows[row][i]);
      if (focus.column < start) return keyboardFocus(row, i, focus.column);
    }
    return focus;
  }
  // Cursor positions are UTF-16 offsets; step over surrogate pairs together.
  function previousCharacter(value, at) {
    if (at <= 0) return 0;
    var c = value.charCodeAt(at - 1), prev = value.charCodeAt(at - 2);
    return c >= 0xdc00 && c <= 0xdfff && prev >= 0xd800 && prev <= 0xdbff ? at - 2 : at - 1;
  }
  function nextCharacter(value, at) {
    if (at >= value.length) return value.length;
    var c = value.charCodeAt(at), next = value.charCodeAt(at + 1);
    return c >= 0xd800 && c <= 0xdbff && next >= 0xdc00 && next <= 0xdfff ? at + 2 : at + 1;
  }
  function nameEdit(state, action, value) {
    var draft = state.draft, cursor = Math.max(0, Math.min(draft.length, state.cursor)),
      upper = !!state.upper, symbols = !!state.symbols, before, letter;
    if (action === 'caps') upper = !upper;
    else if (action === 'symbols') symbols = !symbols;
    else if (action === 'cursor-left') cursor = previousCharacter(draft, cursor);
    else if (action === 'cursor-right') cursor = nextCharacter(draft, cursor);
    else if (action === 'delete' && cursor > 0) {
      before = previousCharacter(draft, cursor);
      draft = draft.slice(0, before) + draft.slice(cursor); cursor = before;
    } else if (action === 'clear') { draft = ''; cursor = 0; upper = false; }
    else if (action === 'insert' && typeof value === 'string') {
      letter = value.toUpperCase() !== value.toLowerCase();
      if (upper && letter) value = value.toUpperCase();
      if (draft.length + value.length <= 40) {
        draft = draft.slice(0, cursor) + value + draft.slice(cursor);
        cursor += value.length;
        // Numbers, punctuation and spaces do not consume an armed Shift.
        if (upper && letter) upper = false;
      }
    }
    return { draft: draft, cursor: cursor, upper: upper, symbols: symbols };
  }
  // One fixed leading edge in every mode. Icons-only is a fixed-width column;
  // the other modes grow to the right, with a consistent trailing text margin.
  // Text-only scales around its own aligned text origin, Both around x=28.
  function homePlateBounds(mode, textWidth, grow) {
    var left = 12, pad = 30, right;
    if (mode === 'icons') return { left: left, width: 144 };
    right = mode === 'text' ? 42 + textWidth * grow : 28 + (100 + textWidth) * grow;
    return { left: left, width: right + pad - left };
  }
  var api = { homePlateBounds: homePlateBounds, icons: icons, iconId: iconId, clean: clean, get: get, change: change, name: name, display: display,
    keyboardRows: keyboardRows, symbolRows: symbolRows, keySpan: keySpan, keyboardFocus: keyboardFocus, moveKeyboard: moveKeyboard, nameEdit: nameEdit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.FrameCustomization = api;
}());
