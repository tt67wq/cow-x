// T-5 红测试：拷入 tests/messages.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGenerateMsg, validateMsg } from '../extension/lib/messages.js';

test('构造 generate 消息', () => {
  const m = makeGenerateMsg({ style: 's', idea: 'i' });
  assert.equal(m.type, 'generate');
  assert.equal(validateMsg(m), true);
});
test('拒绝未知类型与缺字段', () => {
  assert.equal(validateMsg({ type: 'nope' }), false);
  assert.equal(validateMsg({ type: 'generate' }), false);
});
