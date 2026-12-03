# ISSUE-8: extractPost 用 .attrs 而非 getAttribute，tabindex 修复在真实浏览器无效

- **来源**: T-8-review（评审 d930b01）
- **发现者**: cow-x-pi1
- **影响文件**: extension/inject/read-post.js
- **严重级**: 🔴 关键 — 修复在真实 Chrome 扩展中静默失效

## 现象

d930b01 中主帖定位代码：

```js
const mainTweet = allTweets.find(t => t.attrs && t.attrs.tabindex === '-1')
    || allTweets[allTweets.length - 1];
```

真实浏览器 DOM 元素（HTMLElement）没有 `.attrs` 属性。标准 API 是 `.getAttribute('tabindex')` 或 `.attributes` NamedNodeMap。

`t.attrs` 永远为 `undefined` → `undefined && ...` → `undefined`（falsy） → `.find()` 永远找不到 → fallback 到 `allTweets[allTweets.length - 1]`（旧行为）。

**T-8 的修复在真实 Chrome 扩展加载后完全无效。**

## 为什么测试没抓到

tests/dom-stub.js 的 Node 类定义了 `.attrs` 对象，mock 环境通过。但注入到 X 页面时操作的是真实 HTMLElement，api 不一致。

## 修法

一行：

```diff
- const mainTweet = allTweets.find(t => t.attrs && t.attrs.tabindex === '-1')
+ const mainTweet = allTweets.find(t => t.getAttribute('tabindex') === '-1')
```

同时更新 dom-stub.js 的 Node 类增加 `getAttribute(name)` 方法，确保测试环境与浏览器 API 一致。

- status: open

- status: fixed via T-11（61b9595），待复评+测试

- status: closed（T-11 修复 61b9595，复评 fb69502/02f897c approve，测试 ee7baa6 PASS）
