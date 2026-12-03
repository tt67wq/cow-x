// inject 文件走 chrome.scripting files 注入 = classic script，顶层 export 会 SyntaxError
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

for (const f of ['read-post.js', 'fill-reply.js']) {
  test(`inject/${f} 可作为 classic script 执行并注册 cowX`, () => {
    const src = readFileSync(new URL(`../extension/inject/${f}`, import.meta.url), 'utf8');
    const ctx = { globalThis: {} };
    ctx.globalThis = ctx; // 页面全局
    vm.createContext(ctx);
    vm.runInContext(src, ctx); // classic 模式：有 export 这里直接抛 SyntaxError
    assert.equal(typeof ctx.cowX, 'object');
  });
}
