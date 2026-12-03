// ego-lite getMessage 返回空串时不得清空 HTML 内置文案
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('panel/options initI18n 空串回退保留原文', () => {
  for (const f of ['extension/panel.js','extension/options.js']) {
    const s = read(f);
    // 不允许无条件赋值 getMessage 结果
    assert.ok(!/el\.textContent = chrome\.i18n\.getMessage\([^)]*\);/.test(s), f + ' 无条件覆盖');
    assert.match(s, /getMessage[\s\S]{0,120}(\|\||if|\?)/, f + ' 无回退逻辑');
  }
});
test('动态串有英文兜底（generateBtn/generating 等）', () => {
  const s = read('extension/panel.js');
  assert.match(s, /msg\('generateBtn', 'Generate 3 candidates'\)/);
  assert.match(s, /getMessage\(key\) \|\| fallback/);
});
