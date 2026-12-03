// 宽 host 权限改为运行时按需申请：manifest 无 https://*/*，保存云地址时请求授权
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('extension/manifest.json', 'utf8'));
const options = readFileSync('extension/options.js', 'utf8');

test('manifest: no broad https host permission; optional_host_permissions carries it', () => {
  assert.ok(!manifest.host_permissions.includes('https://*/*'), 'broad host permission must move out');
  assert.ok(manifest.host_permissions.includes('https://x.com/*'));
  assert.ok(manifest.host_permissions.includes('http://127.0.0.1/*'));
  assert.ok((manifest.optional_host_permissions || []).includes('https://*/*'));
});

test('options save requests permission for remote https baseUrl before writing config', () => {
  assert.match(options, /chrome\.permissions\.request/);
  // origin pattern derived from the URL, not hardcoded
  assert.match(options, /origin/);
});

test('pure helper: permissionPatternFor(baseUrl) — https remote needs origin/*, local http needs none', async () => {
  const { permissionPatternFor } = await import('../extension/lib/config.js');
  assert.equal(permissionPatternFor('https://api.openai.com'), 'https://api.openai.com/*');
  assert.equal(permissionPatternFor('https://dashscope.aliyuncs.com/compatible-mode'), 'https://dashscope.aliyuncs.com/*');
  assert.equal(permissionPatternFor('http://127.0.0.1:11434'), null);
  assert.equal(permissionPatternFor('http://localhost:1234'), null);
});
