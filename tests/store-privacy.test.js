// S-2 隐私政策：PRIVACY.md 覆盖关键声明 + README 链接
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('PRIVACY.md 英文且覆盖关键声明', () => {
  const s = readFileSync(new URL('../../PRIVACY.md', import.meta.url), 'utf8');
  assert.match(s, /local/i);
  assert.match(s, /127\.0\.0\.1|localhost/);
  assert.match(s, /no.*(telemetry|analytics|collect)/i);
  assert.match(s, /clipboard/i);
  assert.match(s, /X \(Twitter\)|x\.com/i);
  assert.ok(!/[\u4e00-\u9fff]{4,}/.test(s), '正文应为英文');
});
test('README 含隐私政策链接', () => {
  const s = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
  assert.match(s, /PRIVACY\.md|privacy/i);
});
