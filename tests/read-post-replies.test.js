// T-8 红测试：拷入 tests/read-post-replies.test.js（ISSUE-4）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from './dom-stub.js';
import { extractPost } from '../extension/inject/read-post.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

test('含回复的详情页仍抓主帖而非回复', () => {
  const html = readFileSync(join(__dirname, 'fixtures', 'post-with-replies.html'), 'utf-8');
  const post = extractPost(parseHTML(html));
  assert.ok(post, '应解析出帖子');
  assert.equal(post.text, '这是主帖正文，不应被回复顶掉。');
  assert.match(post.author, /main_author/);
});
