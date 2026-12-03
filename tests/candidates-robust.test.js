// JSON 损坏容错：裸换行/尾逗号/单引号/截断
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCandidates, generateCandidates } from '../extension/lib/generate.js';

test('字符串值里的裸换行可修复', () => {
  const raw = '[{"text":"第一行\n第二行","reason":"r"},{"text":"b"},{"text":"c"}]';
  const out = parseCandidates(raw);
  assert.equal(out.length, 3);
  assert.ok(out[0].text.includes('第二行'));
});

test('尾逗号可修复', () => {
  const out = parseCandidates('[{"text":"a",},{"text":"b",},{"text":"c",},]');
  assert.equal(out.length, 3);
});

test('截断的 JSON 尽量抢救完整对象', () => {
  const raw = '[{"text":"a","reason":"r","zh":""},{"text":"b","reason":"r","zh":""},{"text":"c","rea';
  const out = parseCandidates(raw);
  assert.ok(out.length >= 2);
  assert.equal(out[0].text, 'a');
});

test('彻底没救才抛错', () => {
  assert.throws(() => parseCandidates('今天天气不错'), /候选/);
});

test('请求带 response_format json_object', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    assert.deepEqual(b.response_format, { type: 'json_object' });
    return { ok: true, json: async () => ({ choices: [{ message: { content: '{"candidates":[{"text":"a"},{"text":"b"},{"text":"c"}]}' } }] }) };
  };
  const out = await generateCandidates({ post: 'p', style: '' }, cfg, f);
  assert.equal(out.length, 3);
});

test('对象包裹 candidates 键也能解析', () => {
  const out = parseCandidates('{"candidates":[{"text":"a"},{"text":"b"},{"text":"c"}]}');
  assert.equal(out.length, 3);
});

test('首次损坏自动重试一次', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  let n = 0;
  const f = async () => {
    n++;
    const content = n === 1 ? '抱歉我不会' : '[{"text":"a"},{"text":"b"},{"text":"c"}]';
    return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) };
  };
  const out = await generateCandidates({ post: 'p', style: '' }, cfg, f);
  assert.equal(n, 2);
  assert.equal(out.length, 3);
});
