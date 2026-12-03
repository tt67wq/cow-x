// T-4 红测试：拷入 tests/config.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, validateBaseUrl } from '../extension/lib/config.js';

test('默认值与去尾斜杠', () => {
  const c = normalizeConfig({ baseUrl: 'http://127.0.0.1:11434/' });
  assert.equal(c.baseUrl, 'http://127.0.0.1:11434');
  assert.ok(Array.isArray(c.personas));
});
test('https 任意主机放行，http 仅本机', () => {
  assert.equal(validateBaseUrl('http://127.0.0.1:11434'), true);
  assert.equal(validateBaseUrl('http://localhost:1234'), true);
  assert.equal(validateBaseUrl('https://api.openai.com'), true);
  assert.equal(validateBaseUrl('http://evil.example.com'), false);
});
test('personas 容错', () => {
  assert.deepEqual(normalizeConfig({ personas: 'bad' }).personas, []);
});
