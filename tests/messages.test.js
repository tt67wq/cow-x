// T-5 测试：消息构造与校验
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGenerateMsg, makeFillMsg, validateMsg } from '../extension/lib/messages.js';

test('构造 generate 消息', () => {
  const m = makeGenerateMsg({ style: 's', idea: 'i' });
  assert.equal(m.type, 'generate');
  assert.equal(m.style, 's');
  assert.equal(m.idea, 'i');
  assert.equal(validateMsg(m), true);
});

test('构造 fill 消息', () => {
  const m = makeFillMsg({ draft: 'hello' });
  assert.equal(m.type, 'fill');
  assert.equal(m.draft, 'hello');
  assert.equal(validateMsg(m), true);
});

test('拒绝未知类型与缺字段', () => {
  assert.equal(validateMsg(null), false);
  assert.equal(validateMsg({}), false);
  assert.equal(validateMsg({ type: 'nope' }), false);
  assert.equal(validateMsg({ type: 'generate' }), false);
  assert.equal(validateMsg({ type: 'generate', style: 123, idea: 'i' }), false);
  assert.equal(validateMsg({ type: 'fill' }), false);
  assert.equal(validateMsg({ type: 'fill', draft: 123 }), false);
});
