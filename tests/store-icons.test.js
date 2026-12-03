// S-1 图标：三档 PNG 存在 + manifest 接线
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const pngSize = (p) => { const b = readFileSync(p); assert.equal(b.slice(1,4).toString(), 'PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('icons 16/48/128 PNG 尺寸正确', () => {
  for (const n of [16,48,128]) {
    const [w,h] = pngSize(new URL(`../../extension/icons/icon${n}.png`, import.meta.url));
    assert.equal(w, n); assert.equal(h, n);
  }
});
test('manifest icons + action.default_icon 接线', () => {
  const m = JSON.parse(readFileSync(new URL('../../extension/manifest.json', import.meta.url), 'utf8'));
  assert.equal(m.icons['16'], 'icons/icon16.png');
  assert.equal(m.icons['48'], 'icons/icon48.png');
  assert.equal(m.icons['128'], 'icons/icon128.png');
  assert.ok(m.action.default_icon);
});
