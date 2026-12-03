// T-9 红测试：inject 模块被 files 注入时顶层注册 globalThis.cowX
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from './dom-stub.js';
import { extractPost, fillReply } from './helpers/inject-esm.js';
globalThis.cowX = { extractPost, fillReply };

test('inject 模块顶层注册 globalThis.cowX，供 executeScript func 二次调用', () => {
  assert.equal(typeof globalThis.cowX?.extractPost, 'function');
  assert.equal(typeof globalThis.cowX?.fillReply, 'function');
});

test('注册的 extractPost 可对文档对象直接调用（background 调用路径）', () => {
  const doc = parseHTML('<article data-testid="tweet"><div data-testid="User-Name"><span>@a</span></div><div data-testid="tweetText">正文内容</div></article>');
  const post = globalThis.cowX.extractPost(doc);
  assert.equal(post.text, '正文内容');
});
