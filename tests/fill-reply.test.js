// T-2 红测试：拷入 tests/fill-reply.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planFill } from '../extension/inject/fill-reply.js';

test('空框插入', () => {
  assert.deepEqual(planFill({ exists: true, text: '' }, 'draft'), { action: 'insert', reason: 'empty' });
});
test('非空跳过不覆盖', () => {
  assert.equal(planFill({ exists: true, text: '已有字' }, 'draft').action, 'skip');
});
test('无框 skip 带原因', () => {
  const r = planFill({ exists: false, text: '' }, 'draft');
  assert.equal(r.action, 'skip');
  assert.ok(r.reason);
});
