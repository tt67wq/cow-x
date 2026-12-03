// 应用语言走打包语言包（createT），彻底不依赖 chrome.i18n——ego-lite 空串问题从根上消除
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('panel/options 不再直接消费 getMessage 结果（createT 直读打包包）', () => {
  for (const f of ['extension/panel.js','extension/options.js']) {
    const s = read(f).split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/chrome\.i18n/.test(s), f + ' 仍依赖 chrome.i18n');
    assert.match(s, /createT/, f + ' 未接 createT');
  }
});
test('动态串有兜底（msg 两参形态保留）', () => {
  const s = read('extension/panel.js');
  assert.match(s, /msg\('generateBtn', 'Generate 3 candidates'\)/);
});
