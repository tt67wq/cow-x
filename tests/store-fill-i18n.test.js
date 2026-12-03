// ISSUE-10：fill 失败 reason 走 i18n 映射
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('语言包有 errTextboxNotFound/errTextPresent', () => {
  for (const loc of ['en','zh_CN']) {
    const m = JSON.parse(read(`extension/_locales/${loc}/messages.json`));
    assert.ok(m.errTextboxNotFound?.message, loc);
    assert.ok(m.errTextPresent?.message, loc);
  }
});
test('background 不再直透 result.reason', () => {
  const s = read('extension/background.js');
  assert.ok(!/result\?\.reason \|\|/.test(s), '仍直透 reason');
  assert.match(s, /errTextboxNotFound/);
  assert.match(s, /errTextPresent/);
});
