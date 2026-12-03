// 人设：options 存 persona，生成时拼进 system prompt
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, buildSavePayload } from '../extension/lib/config.js';
import { CONFIG_KEYS } from '../extension/lib/storage.js';
import { generateCandidates } from '../extension/lib/generate.js';

test('normalizeConfig 带 persona 默认空串', () => {
  assert.equal(normalizeConfig({}).persona, '');
  assert.equal(normalizeConfig({ persona: '我是程序员' }).persona, '我是程序员');
});

test('CONFIG_KEYS 含 persona（否则读不到）', () => {
  assert.ok(CONFIG_KEYS.includes('persona'));
});

test('buildSavePayload 保留 persona', () => {
  const r = buildSavePayload({ baseUrl: 'http://127.0.0.1:3425', persona: '爱吐槽的打工人' });
  assert.ok(r.ok);
  assert.equal(r.payload.persona, '爱吐槽的打工人');
});

test('generateCandidates 把人设拼进 system prompt', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    assert.match(b.messages[0].content, /爱吐槽的打工人/);
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"a"},{"text":"b"},{"text":"c"}]' } }] }) };
  };
  await generateCandidates({ post: 'p', style: '', persona: '爱吐槽的打工人' }, cfg, f);
});

test('无人设不影响原 prompt', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    assert.ok(!b.messages[0].content.includes('人设'));
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"a"}]' } }] }) };
  };
  await generateCandidates({ post: 'p', style: '' }, cfg, f);
});


test('system prompt 要求回复语言跟随帖子原文', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    assert.match(b.messages[0].content, /语言/);
    assert.match(b.messages[0].content, /日语|原文语言|相同语言/);
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"a"}]' } }] }) };
  };
  await generateCandidates({ post: 'p', style: '' }, cfg, f);
});

test('prompt 固定三角度：提问/接梗增量/自嘲共鸣，且禁纯附和', async () => {
  const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    const sys = b.messages[0].content;
    assert.match(sys, /提问/);
    assert.match(sys, /自嘲|共鸣/);
    assert.match(sys, /附和|说得好/);
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"a"}]' } }] }) };
  };
  await generateCandidates({ post: 'p', style: '' }, cfg, f);
});
