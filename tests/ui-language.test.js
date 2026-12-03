import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeConfig, buildSavePayload } from '../extension/lib/config.js';

test('config: uiLang 默认 zh，可存 en，非法值回退 zh', () => {
  assert.equal(normalizeConfig({}).uiLang, 'zh');
  assert.equal(normalizeConfig({ uiLang: 'en' }).uiLang, 'en');
  assert.equal(normalizeConfig({ uiLang: 'xx' }).uiLang, 'zh');
  const r = buildSavePayload({ baseUrl: 'http://127.0.0.1:3425', uiLang: 'en' });
  assert.equal(r.payload.uiLang, 'en');
});

test('generateCandidates: uiLang=en 时 system prompt 用英文钉死 reason/译文语言', async () => {
  const { generateCandidates } = await import('../extension/lib/generate.js');
  let sys = '';
  const f = async (url, opts) => {
    sys = JSON.parse(opts.body).messages[0].content;
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"hi","reason":"r","zh":""}]' } }] }) };
  };
  await generateCandidates({ post: 'p', persona: 'x' }, { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '', uiLang: 'en' }, f);
  assert.match(sys, /reason.*English|English.*reason/i);
  assert.match(sys, /translation.*English|English.*translation/i);
});

test('generateCandidates: 默认 zh 时 prompt 明确不受帖子语言影响', async () => {
  const { generateCandidates } = await import('../extension/lib/generate.js');
  let sys = '';
  const f = async (url, opts) => {
    sys = JSON.parse(opts.body).messages[0].content;
    return { ok: true, json: async () => ({ choices: [{ message: { content: '[{"text":"hi","reason":"r","zh":""}]' } }] }) };
  };
  await generateCandidates({ post: 'p' }, { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' }, f);
  assert.match(sys, /无论帖子.*语言|不受帖子语言影响/);
});

test('options: 有 uiLang 下拉且保存接线；panel 提示语跟随 uiLang', () => {
  const html = readFileSync('extension/options.html', 'utf8');
  assert.match(html, /name="uiLang"/);
  const opts = readFileSync('extension/options.js', 'utf8');
  assert.match(opts, /uiLang/);
  const panel = readFileSync('extension/panel.js', 'utf8');
  assert.match(panel, /uiLang/);
});
