// T-1 红测试：派发时由 conductor 拷入 tests/read-post.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractPost } from '../extension/inject/read-post.js';

test('空 DOM 返回 null 不抛错', () => {
  assert.equal(extractPost(null), null);
});

test('从 fixture 结构抓正文与作者', () => {
  const root = {
    querySelector(sel) {
      if (sel.includes('tweetText')) return { textContent: 'hello world' };
      if (sel.includes('User-Name')) return { textContent: 'Alice\n@alice' };
      return null;
    },
    querySelectorAll() { return []; },
  };
  const post = extractPost(root);
  assert.equal(post.text, 'hello world');
  assert.match(post.author, /alice/);
});
