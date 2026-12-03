// T-11 红测试：拷入 tests/read-post-getattribute.test.js（ISSUE-8）
// 用标准 DOM API 风格的最小 stub（getAttribute），不带 .attrs —— 模拟真实浏览器
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractPost } from '../extension/inject/read-post.js';

function el(attrs, children = [], text = '') {
  return {
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    querySelector(sel) { return find(this, sel); },
    querySelectorAll(sel) { return findAll(this, sel); },
    get textContent() { return text + children.map(c => c.textContent).join(''); },
    children,
  };
};
function match(e, sel) {
  const m = sel.match(/\[data-testid="(.+?)"\]/);
  return m ? e.getAttribute('data-testid') === m[1] : false;
};
function findAll(root, sel) {
  const out = [];
  for (const c of root.children || []) { if (match(c, sel)) out.push(c); out.push(...findAll(c, sel)); }
  return out;
};
function find(root, sel) { return findAll(root, sel)[0] || null; }

test('标准 getAttribute DOM 下 tabindex 主帖定位生效', () => {
  const main = el({ 'data-testid': 'tweet', tabindex: '-1' }, [
    el({ 'data-testid': 'User-Name' }, [], '主帖@author_main'),
    el({ 'data-testid': 'tweetText' }, [], '主帖正文'),
  ]);
  const reply = el({ 'data-testid': 'tweet' }, [
    el({ 'data-testid': 'User-Name' }, [], '回复@author_reply'),
    el({ 'data-testid': 'tweetText' }, [], '回复正文'),
  ]);
  const root = el({}, [main, reply]);
  const post = extractPost(root);
  assert.equal(post.text, '主帖正文');
  assert.match(post.author, /author_main/);
});
