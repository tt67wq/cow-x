// T-7 红测试：拷入 tests/options-validate.test.js（ISSUE-3）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSavePayload } from '../extension/lib/config.js';

test('合法本机地址通过', () => {
  const r = buildSavePayload({ baseUrl: 'http://127.0.0.1:11434', model: 'm', apiKey: '' });
  assert.equal(r.ok, true);
  assert.equal(r.payload.baseUrl, 'http://127.0.0.1:11434');
});
test('明文远程 http 拒绝且不产出 payload', () => {
  const r = buildSavePayload({ baseUrl: 'http://evil.example.com', model: 'm', apiKey: '' });
  assert.equal(r.ok, false);
  assert.ok(r.error);
  assert.equal(r.payload, undefined);
});
test('伪装本机域名拒绝', () => {
  assert.equal(buildSavePayload({ baseUrl: 'http://localhost.evil.com', model: 'm', apiKey: '' }).ok, false);
});