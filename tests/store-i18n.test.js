// S-3 i18n：语言包键集一致 + HTML/JS 无硬编码用户可见中文 + manifest __MSG__
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('en 与 zh_CN 语言包键集一致且非空', () => {
  const en = JSON.parse(read('extension/_locales/en/messages.json'));
  const zh = JSON.parse(read('extension/_locales/zh_CN/messages.json'));
  const ek = Object.keys(en).sort(), zk = Object.keys(zh).sort();
  assert.deepEqual(ek, zk);
  assert.ok(ek.length >= 15, '至少15条文案');
  for (const k of ek) { assert.ok(en[k].message); assert.ok(zh[k].message); }
});
test('manifest name/description 用 __MSG__ 且 default_locale=en', () => {
  const m = JSON.parse(read('extension/manifest.json'));
  assert.match(m.name, /^__MSG_\w+__$/);
  assert.match(m.description, /^__MSG_\w+__$/);
  assert.equal(m.default_locale, 'en');
});
test('panel/options HTML 无硬编码中文正文', () => {
  for (const f of ['extension/panel.html','extension/options.html']) {
    const s = read(f).replace(/<style>[\s\S]*?<\/style>/g,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<option value="zh">中文<\/option>/g,''); // 语言选择器的语言名以母语显示，属自描述文案
    assert.ok(!/[\u4e00-\u9fff]/.test(s), f + ' 仍有中文');
  }
});
test('panel.js/options.js 用户可见串走 i18n', () => {
  for (const f of ['extension/panel.js','extension/options.js']) {
    const s = read(f).split('\n').filter(l => !l.trim().startsWith('//') && !l.trim().startsWith('*')).join('\n');
    assert.ok(!/[\u4e00-\u9fff]/.test(s), f + ' 仍有中文');
    assert.match(s, /i18n|getMessage/);
  }
});
