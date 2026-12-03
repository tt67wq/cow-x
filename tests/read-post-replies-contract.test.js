// T-89-test 契约测试：拷自 .agents/tasks/T-8/red-test.js，加边界补测
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from './dom-stub.js';
import { extractPost } from './helpers/inject-esm.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- 原 red-test 断言 ---

test('含回复的详情页仍抓主帖而非回复（fixture 复验）', () => {
  const html = readFileSync(join(__dirname, 'fixtures', 'post-with-replies.html'), 'utf-8');
  const post = extractPost(parseHTML(html));
  assert.ok(post, '应解析出帖子');
  assert.equal(post.text, '这是主帖正文，不应被回复顶掉。');
  assert.match(post.author, /main_author/);
});

// --- 边界补测：无 tabindex 时降级不抛错 ---

// getAttribute 风格最小 stub（模拟真实浏览器，无 .attrs）
function el(attrs, children = [], text = '') {
  return {
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    querySelector(sel) { return find(this, sel); },
    querySelectorAll(sel) { return findAll(this, sel); },
    get textContent() { return text + children.map(c => c.textContent).join(''); },
    children,
  };
}
function match(e, sel) {
  const m = sel.match(/\[data-testid="(.+?)"\]/);
  return m ? e.getAttribute('data-testid') === m[1] : false;
}
function findAll(root, sel) {
  const out = [];
  for (const c of root.children || []) { if (match(c, sel)) out.push(c); out.push(...findAll(c, sel)); }
  return out;
}
function find(root, sel) { return findAll(root, sel)[0] || null; }

test('无 tabindex 时降级取最后一条 tweet（时间线场景）', () => {
  // 两条 tweet 都没有 tabindex
  const first = el({ 'data-testid': 'tweet' }, [
    el({ 'data-testid': 'User-Name' }, [], 'first_author'),
    el({ 'data-testid': 'tweetText' }, [], '第一条帖子'),
  ]);
  const last = el({ 'data-testid': 'tweet' }, [
    el({ 'data-testid': 'User-Name' }, [], 'last_author'),
    el({ 'data-testid': 'tweetText' }, [], '最后一条帖子'),
  ]);
  const root = el({}, [first, last]);
  const post = extractPost(root);
  assert.equal(post.text, '最后一条帖子');
  assert.match(post.author, /last_author/);
});

// --- inject/ 模块全局入口存在性（读源码断言） ---

test('read-post.js 注册 globalThis.cowX.extractPost', () => {
  const src = readFileSync(join(__dirname, '..', 'extension', 'inject', 'read-post.js'), 'utf-8');
  assert.match(src, /globalThis\.cowX\s*=\s*Object\.assign\(globalThis\.cowX\s*\|\|\s*\{\},\s*\{[^}]*\bextractPost\b[^}]*\}\)/);
});

test('fill-reply.js 注册 globalThis.cowX.fillReply', () => {
  const src = readFileSync(join(__dirname, '..', 'extension', 'inject', 'fill-reply.js'), 'utf-8');
  assert.match(src, /globalThis\.cowX\s*=\s*Object\.assign\(globalThis\.cowX\s*\|\|\s*\{\},\s*\{[^}]*\bfillReply\b[^}]*\}\)/);
});

test('background.js 使用 callInPage 调用注入而不用内联副本', () => {
  const src = readFileSync(join(__dirname, '..', 'extension', 'background.js'), 'utf-8');
  // 确认有 callInPage 调用，且不含旧内联 extractPost 函数体
  assert.match(src, /callInPage/);
  assert.doesNotMatch(src, /function injectReadPost/);
  assert.doesNotMatch(src, /function injectFillReply/);
});