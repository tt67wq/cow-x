// T-3 红测试：拷入 tests/generate.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../extension/lib/generate.js';

const cfg = { baseUrl: 'http://127.0.0.1:11434', model: 'm', apiKey: '' };
const okFetch = async (url, opts) => {
  assert.equal(url, 'http://127.0.0.1:11434/v1/chat/completions');
  assert.equal(opts.headers.Authorization, undefined);
  const body = JSON.parse(opts.body);
  assert.equal(body.messages[0].role, 'system');
  assert.match(body.messages[1].content, /我的思路/);
  return { ok: true, json: async () => ({ choices: [{ message: { content: '草稿' } }] }) };
};

test('拼装请求并返回草稿，无 key 不发 Authorization', async () => {
  assert.equal(await generate({ post: 'p', style: 's', idea: 'i' }, cfg, okFetch), '草稿');
});
test('有 key 发 Bearer 头', async () => {
  const f = async (u, o) => { assert.equal(o.headers.Authorization, 'Bearer k'); return { ok: true, json: async () => ({ choices: [{ message: { content: 'x' } }] }) }; };
  await generate({ post: 'p', style: 's', idea: 'i' }, { ...cfg, apiKey: 'k' }, f);
});
test('非 2xx 抛可读错误', async () => {
  const f = async () => ({ ok: false, status: 500 });
  await assert.rejects(generate({ post: 'p', style: 's', idea: 'i' }, cfg, f), /500/);
});
