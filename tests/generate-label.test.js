// T-6 红测试：拷入 tests/generate-label.test.js（ISSUE-2 修复）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../extension/lib/generate.js';

test('user 消息显式带「我的思路：」标签', async () => {
  let captured;
  const f = async (u, o) => { captured = JSON.parse(o.body); return { ok: true, json: async () => ({ choices: [{ message: { content: 'x' } }] }) }; };
  await generate({ post: '帖子正文', style: 's', idea: '换个角度' }, { baseUrl: 'http://127.0.0.1:11434', model: 'm', apiKey: '' }, f);
  assert.equal(captured.messages[1].content, '帖子正文\n\n我的思路：换个角度');
});
