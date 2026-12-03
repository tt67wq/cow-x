const { test } = require('node:test');
const assert = require('node:assert');
const { generate } = require('../extension/lib/generate.js');

const cfg = { baseUrl: 'http://127.0.0.1:11434', model: 'llama3', apiKey: 'sk-1' };

function stubFetch(body = { choices: [{ message: { content: 'hi' } }] }) {
  const calls = [];
  const fn = async (url, opts) => {
    calls.push({ url, opts });
    return { ok: true, status: 200, json: async () => body };
  };
  fn.calls = calls;
  return fn;
}

test('拼接 URL、headers、messages，返回 content', async () => {
  const fetchImpl = stubFetch();
  const out = await generate({ post: '帖子内容', style: '风格模板', idea: '我的思路' }, cfg, fetchImpl);
  assert.equal(out, 'hi');
  const { url, opts } = fetchImpl.calls[0];
  assert.equal(url, 'http://127.0.0.1:11434/v1/chat/completions');
  assert.equal(opts.headers['Content-Type'], 'application/json');
  assert.equal(opts.headers['Authorization'], 'Bearer sk-1');
  const payload = JSON.parse(opts.body);
  assert.equal(payload.model, 'llama3');
  assert.deepEqual(payload.messages, [
    { role: 'system', content: '风格模板' },
    { role: 'user', content: '帖子内容\n\n我的思路' },
  ]);
});

test('apiKey 为空则不发 Authorization 头', async () => {
  const fetchImpl = stubFetch();
  await generate({ post: 'p', style: 's', idea: 'i' }, { baseUrl: 'http://127.0.0.1:1234', model: 'm', apiKey: '' }, fetchImpl);
  const { url, opts } = fetchImpl.calls[0];
  assert.equal(url, 'http://127.0.0.1:1234/v1/chat/completions');
  assert.ok(!('Authorization' in opts.headers));
});

test('非 2xx 抛 Error('本地 API ' + status)', async () => {
  const fetchImpl = async () => ({ ok: false, status: 500, json: async () => ({}) });
  await assert.rejects(() => generate({ post: '', style: '', idea: '' }, cfg, fetchImpl), /本地 API 500/);
});

test('响应缺 choices 抛可读错误', async () => {
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({}) });
  await assert.rejects(() => generate({ post: '', style: '', idea: '' }, cfg, fetchImpl), /choices/);
});
