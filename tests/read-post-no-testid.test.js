// ego-lite 剥掉 data-testid：无 testid 页面也要能读主帖
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractPost } from './helpers/inject-esm.js';
import { parseHTML } from './dom-stub.js';

const html = readFileSync(new URL('./fixtures/post-no-testid.html', import.meta.url), 'utf8');

test('无 data-testid 时按 article+lang 读主帖（tabindex 定位）', () => {
  const post = extractPost(parseHTML(html));
  assert.ok(post, 'post 非空');
  assert.equal(post.text, '这是主帖正文，不应被回复顶掉。');
  assert.match(post.author, /main_author/);
});

test('无 tabindex 的无 testid 页面降级不抛错', () => {
  const noTab = html.replace(' tabindex="-1"', '');
  const post = extractPost(parseHTML(noTab));
  assert.ok(post);
  assert.ok(post.text.length > 0);
});
