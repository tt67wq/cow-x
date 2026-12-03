import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('panel 无 style 下拉与残留引用', () => {
  const html = read('extension/panel.html');
  assert.ok(!html.includes('style-select') && !html.includes('styleLabel'));
  const js = read('extension/panel.js');
  assert.ok(!js.includes('styleSelect') && !js.includes('styleDefault'));
});
test('语言包无 styleLabel/styleDefault 孤儿键', () => {
  for (const loc of ['en','zh_CN']) {
    const m = JSON.parse(read(`extension/_locales/${loc}/messages.json`));
    assert.ok(!('styleLabel' in m) && !('styleDefault' in m));
  }
});
