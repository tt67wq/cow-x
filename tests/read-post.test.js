import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractPost } from '../extension/inject/read-post.js';
import { parseHTML } from './dom-stub.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturePath = join(__dirname, 'fixtures', 'post.html');

test('空 DOM 返回 null 不抛错', () => {
  assert.equal(extractPost(null), null);
  assert.equal(extractPost(undefined), null);
  assert.equal(extractPost({}), null);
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

test('从静态 fixture 解析帖子：正文、作者、上文', () => {
  const html = readFileSync(fixturePath, 'utf-8');
  const doc = parseHTML(html);

  // 在整个文档上调用 — 应该能找到帖子
  const post = extractPost(doc);
  assert.ok(post, '应解析出帖子');

  assert.equal(post.text, '这是主帖正文，包含核心内容。');
  assert.match(post.author, /charlie_x/);
  assert.equal(post.context.length, 2);
  assert.match(post.context[0], /第一条引用帖/);
  assert.match(post.context[1], /第二条上文/);
});

test('空 fixture 区域返回 null', () => {
  const html = readFileSync(fixturePath, 'utf-8');
  const doc = parseHTML(html);
  const emptyDiv = doc.querySelector('#empty-thread');
  assert.ok(emptyDiv, 'fixture 应包含空区域');

  const post = extractPost(emptyDiv);
  assert.equal(post, null);
});
