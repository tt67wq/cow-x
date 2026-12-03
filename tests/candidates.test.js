// 3候选改造：generateCandidates 请求JSON三选项，parseCandidates 容错解析
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCandidates, parseCandidates } from '../extension/lib/generate.js';

const cfg = { baseUrl: 'http://127.0.0.1:3425', model: 'm', apiKey: '' };
const three = [
  { text: '山不来就我，我便去就山。', reason: '顺着比喻接', zh: '' },
  { text: 'Touch grass, literally.', reason: '英文梗', zh: '字面意义的摸草（去户外）。' },
  { text: '第三条', reason: 'r3', zh: '' },
];

test('请求体要求3候选JSON，返回解析后的数组', async () => {
  const f = async (u, o) => {
    const b = JSON.parse(o.body);
    assert.match(b.messages[0].content, /3/);
    assert.match(b.messages[0].content, /JSON/);
    assert.ok(!b.messages[1].content.includes('我的思路'));
    return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(three) } }] }) };
  };
  const out = await generateCandidates({ post: 'p', style: 's' }, cfg, f);
  assert.equal(out.length, 3);
  assert.equal(out[1].zh, '字面意义的摸草（去户外）。');
});

test('容忍 markdown 代码围栏与前后废话', () => {
  const raw = '好的，以下是方案：\n```json\n' + JSON.stringify(three) + '\n```\n希望有帮助';
  const out = parseCandidates(raw);
  assert.equal(out.length, 3);
  assert.equal(out[0].text, '山不来就我，我便去就山。');
});

test('坏响应抛可读错误', () => {
  assert.throws(() => parseCandidates('完全不是JSON'), /候选/);
  assert.throws(() => parseCandidates('[{"nope":1}]'), /候选/);
});

test('缺 reason/zh 补空串，text 必须有', () => {
  const out = parseCandidates('[{"text":"a"},{"text":"b"},{"text":"c"}]');
  assert.equal(out[0].reason, '');
  assert.equal(out[0].zh, '');
});
