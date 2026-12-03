import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateBaseUrl, buildSavePayload } from '../extension/lib/config.js';

test('https 云 API 放行，http 仍仅本机', () => {
  assert.equal(validateBaseUrl('https://api.openai.com'), true);
  assert.equal(validateBaseUrl('https://dashscope.aliyuncs.com/compatible-mode'), true);
  assert.equal(validateBaseUrl('http://127.0.0.1:3425'), true);
  assert.equal(validateBaseUrl('http://api.openai.com'), false); // 明文远程拒绝
  assert.equal(validateBaseUrl('ftp://x.com'), false);
});
test('buildSavePayload 接受云地址', () => {
  assert.ok(buildSavePayload({ baseUrl: 'https://api.moonshot.cn', model: 'm', apiKey: 'sk-x' }).ok);
});
test('manifest host_permissions 覆盖任意 https', () => {
  const m = JSON.parse(readFileSync(new URL('../extension/manifest.json', import.meta.url), 'utf8'));
  assert.ok((m.optional_host_permissions || []).includes('https://*/*'), 'broad https moved to runtime-requested optional permissions');
});
