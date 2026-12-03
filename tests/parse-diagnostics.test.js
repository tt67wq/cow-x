import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCandidates } from '../extension/lib/generate.js';

test('模型在字符串里用未转义英文双引号 → 修复后仍能解析', () => {
  const raw = '[{"text":"读到"不知常，妄作凶"这句被戳到了","reason":"接梗","zh":""},{"text":"第二条","reason":"r2","zh":""},{"text":"第三条","reason":"r3","zh":""}]';
  const c = parseCandidates(raw);
  assert.equal(c.length, 3);
  assert.ok(c[0].text.includes('不知常'));
});

test('彻底无法解析时错误带原文片段（诊断不再是黑盒）', () => {
  assert.throws(() => parseCandidates('抱歉，我无法生成。'), /原文片段/);
});
