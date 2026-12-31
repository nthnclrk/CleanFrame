import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../app/customization.js', import.meta.url), 'utf8');
function load(extra = []) {
  const box = { window: { FrameExtraIcons: extra } };
  runInNewContext(source, box);
  return box.window.FrameCustomization;
}
function json(value) { return JSON.parse(JSON.stringify(value)); }
test('defaults, independent name/icon, reset and immutable app identity', () => {
  const c = load();
  const app = { id: 'hdmi1', name: 'HDMI 1', source: true, port: 1, appId: 'org.tizen.tv-viewer', mark: true };
  const blank = c.clean(null);
  assert.deepEqual(json(blank), {});
  const named = c.change(blank, 'hdmi1', { name: 'NVIDIA Shield' });
  assert.deepEqual(json(blank), {});
  const both = c.change(named, 'hdmi1', { icon: 'appletv' });
  assert.deepEqual(json(c.display(app, both)), { ...app, name: 'NVIDIA Shield', customIcon: 'appletv' });
  assert.equal(app.name, 'HDMI 1');
  assert.deepEqual(json(c.change(both, 'hdmi1', { name: '' })), { hdmi1: { name: '', icon: 'appletv' } });
  assert.deepEqual(json(c.change(both, 'hdmi1', { icon: '' })), { hdmi1: { name: 'NVIDIA Shield', icon: '' } });
  assert.deepEqual(json(c.change(both, 'hdmi1', { name: '', icon: '' })), {});
});
test('saved preferences accept bounded names and only local allowlisted icons', () => {
  const c = load([{ id: 'custom-tabler-device-gamepad-2', name: 'Nintendo Switch', category: 'Devices' },
    { id: '../../bad', name: 'bad', category: 'Devices' }]);
  assert.equal(c.iconId('custom-tabler-device-gamepad-2'), true);
  assert.equal(c.iconId('../../bad'), false);
  assert.deepEqual(json(c.clean(JSON.parse('{"hdmi2":{"name":" Nintendo Switch ","icon":"custom-tabler-device-gamepad-2"},"__proto__":{"name":"bad","icon":"livetv"},"hdmi3":{"name":"A","icon":"https://example.com/icon.svg"},"constructor":{"name":"bad"}}'))),
    { hdmi2: { name: 'Nintendo Switch', icon: 'custom-tabler-device-gamepad-2' }, hdmi3: { name: 'A', icon: '' } });
  assert.equal(c.name('  A\nB\tC  '), 'ABC');
  assert.equal(c.name('x'.repeat(100)).length, 40);
});
test('native applications keep package identity and original icon metadata', () => {
  const c = load(), original = { id: 'AbCdEf1234.FamilyApp', appId: 'AbCdEf1234.FamilyApp', name: 'Family App', icon: '/usr/icon.png' };
  const out = c.change({}, original.id, { name: 'Family', icon: 'spotify' });
  assert.deepEqual(json(c.display(original, out)), { ...original, name: 'Family', customIcon: 'spotify' });
  assert.equal(c.display(original, {}).name, 'Family App');
});
test('HDMI 1-4 each have independently numbered icon assets', () => {
  const main = readFileSync(new URL('../app/main.js', import.meta.url), 'utf8');
  const icons = [1, 2, 3, 4].map(n => readFileSync(new URL('../app/assets/icons/hdmi' + n + '.svg', import.meta.url), 'utf8'));
  assert.equal(new Set(icons).size, 4);
  for (let n = 1; n <= 4; n++) {
    const line = main.match(new RegExp("\\{ id: 'hdmi" + n + "'[^}]+\\}"))?.[0];
    assert.ok(line && line.includes('port: ' + n) && !line.includes("brand: 'hdmi4'"));
  }
});
test('letter and symbol planes occupy the same ten-column grid', () => {
  const c = load();
  const rows = c.keyboardRows;
  assert.deepEqual(json(rows.slice(2, 4).map(r => r.join(''))), ['1234567890', 'qwertyuiop']);
  assert.deepEqual(json(rows[4]), [...'asdfghjkl,']);
  assert.deepEqual(json(rows[5]), ['caps', ...'zxcvbnm.', 'delete']);
  assert.deepEqual(json(rows[6]), ['symbols', 'cursor-left', 'cursor-right', 'space', '-', '_', 'save']);
  for (const plane of [rows, c.symbolRows]) {
    assert.deepEqual(json(plane.slice(2).map(r => r.reduce((n, k) => n + c.keySpan(k), 0))), [10, 10, 10, 10, 10]);
    assert.deepEqual(json(plane.map(r => r.map(c.keySpan))), json(rows.map(r => r.map(c.keySpan))));
    assert.equal(new Set(plane.flat()).size, plane.flat().length);
  }
  for (const ch of 'àèéìòù&+/:;!?()[]') assert.ok(c.symbolRows.flat().includes(ch));
});
test('vertical navigation preserves its column through wide keys and header actions', () => {
  const c = load(), focus = c.keyboardFocus, move = c.moveKeyboard;
  for (let row = 2; row < 6; row++) {
    for (let column = 0; column < 10; column++) {
      const initial = focus(row, column);
      const down = move(initial, 'down');
      assert.equal(down.column, column);
      assert.deepEqual(json(move(down, 'up')), json(initial));
      const up = move(initial, 'up');
      assert.equal(up.column, column);
      assert.deepEqual(json(move(up, 'down')), json(initial));
    }
  }
  assert.deepEqual(json(move(focus(5, 3), 'down')), { r: 6, c: 3, column: 3 }); // C -> Space
  assert.deepEqual(json(move(focus(5, 5), 'down')), { r: 6, c: 3, column: 5 }); // B -> Space
  assert.deepEqual(json(move(focus(5, 9), 'down')), { r: 6, c: 6, column: 9 }); // Backspace -> Save
  assert.deepEqual(json(move(focus(1, 0), 'down')), { r: 2, c: 8, column: 8 }); // Clear -> 9
});
test('horizontal movement updates the column anchor and stops at boundaries', () => {
  const c = load(), focus = c.keyboardFocus, move = c.moveKeyboard;
  const start = focus(6, 3, 3);
  assert.deepEqual(json(move(start, 'right')), { r: 6, c: 4, column: 6 });
  assert.deepEqual(json(move(move(start, 'right'), 'up')), { r: 5, c: 6, column: 6 });
  assert.deepEqual(json(move(focus(6, 6, 9), 'right')), { r: 6, c: 6, column: 9 });
  assert.deepEqual(json(move(focus(2, 0), 'left')), { r: 2, c: 0, column: 0 });
});
test('one-shot Shift consumes only the next inserted letter, including accented letters', () => {
  const { nameEdit: edit } = load();
  let s = { draft: '', cursor: 0, upper: false, symbols: false };
  s = edit(s, 'caps'); s = edit(s, 'insert', '1'); s = edit(s, 'insert', '-');
  assert.equal(s.upper, true);
  s = edit(s, 'insert', 's');
  assert.deepEqual(json(s), { draft: '1-S', cursor: 3, upper: false, symbols: false });
  s = edit(s, 'insert', 'h');
  assert.equal(s.draft, '1-Sh');
  s = edit(s, 'symbols'); s = edit(s, 'caps'); s = edit(s, 'insert', 'è');
  assert.deepEqual(json(s), { draft: '1-ShÈ', cursor: 5, upper: false, symbols: true });
  assert.equal(edit(edit(s, 'caps'), 'caps').upper, false);
});
test('cursor arrows, insertion and Backspace edit the text in place', () => {
  const { nameEdit: edit } = load();
  let s = { draft: 'Shild', cursor: 5, upper: false, symbols: false };
  s = edit(edit(s, 'cursor-left'), 'cursor-left');
  assert.equal(s.cursor, 3);
  s = edit(s, 'insert', 'e'); assert.equal(s.draft, 'Shield'); assert.equal(s.cursor, 4);
  s = edit(s, 'delete'); assert.equal(s.draft, 'Shild');
  s = edit(s, 'symbols'); assert.equal(s.cursor, 3); assert.equal(s.draft, 'Shild');
  for (let i = 0; i < 10; i++) s = edit(s, 'cursor-left');
  assert.equal(s.cursor, 0); assert.equal(edit(s, 'delete').draft, 'Shild');
  for (let i = 0; i < 10; i++) s = edit(s, 'cursor-right');
  assert.equal(s.cursor, 5);
  assert.deepEqual(json(edit(s, 'clear')), { draft: '', cursor: 0, upper: false, symbols: true });
});
test('name editing respects the length limit and does not split surrogate pairs', () => {
  const { nameEdit: edit } = load();
  const full = { draft: 'x'.repeat(40), cursor: 20, upper: true, symbols: false };
  assert.deepEqual(json(edit(full, 'insert', 'a')), full);
  const s = { draft: 'A😀B', cursor: 3, upper: false, symbols: false };
  assert.equal(edit(s, 'cursor-left').cursor, 1);
  assert.equal(edit(edit(s, 'cursor-left'), 'cursor-right').cursor, 3);
  assert.deepEqual(json(edit(s, 'delete')), { draft: 'AB', cursor: 1, upper: false, symbols: false });
});

test('home plate aligns the leading edge and respects all three display modes', () => {
  const c = load();
  for (const grow of [1, 1.05, 1.06]) {
    const all = [];
    for (const text of [18, 220, 992]) {
      const icons = c.homePlateBounds('icons', text, grow);
      const onlyText = c.homePlateBounds('text', text, grow);
      const both = c.homePlateBounds('both', text, grow);
      all.push(icons, onlyText, both);
      assert.equal(icons.width, 144);
      assert.equal(icons.left + icons.width / 2, 84);
      assert.ok(Math.abs((42 - onlyText.left) - 30) < 1e-8);
      assert.ok(Math.abs(onlyText.left + onlyText.width - (42 + text * grow) - 30) < 1e-8);
      assert.ok(Math.abs(both.left + both.width - (28 + (100 + text) * grow) - 30) < 1e-8);
    }
    assert.ok(all.every(plate => plate.left === 12 && plate.width > 0));
  }
});
