// ISSUE-9：options 校验报错走 i18n
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('两语言包都有 errInvalidBaseUrl', () => {
  for (const loc of ['en','zh_CN']) {
    const m = JSON.parse(read(`extension/_locales/${loc}/messages.json`));
    assert.ok(m.errInvalidBaseUrl && m.errInvalidBaseUrl.message, loc);
  }
});
test('options.js 失败分支不再直显 result.error', () => {
  const s = read('extension/options.js');
  assert.ok(!/alert\(result\.error\)/.test(s), '仍直显 result.error');
  assert.match(s, /errInvalidBaseUrl/);
});
