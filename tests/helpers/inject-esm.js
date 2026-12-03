// inject 文件是 classic script（files 注入），测试用 vm 加载后以 ESM 转发
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
function load(name) {
  const src = readFileSync(new URL(`../../extension/inject/${name}`, import.meta.url), 'utf8');
  const ctx = {}; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.cowX;
}
export const { extractPost } = load('read-post.js');
const fr = load('fill-reply.js');
export const fillReply = fr.fillReply;
// vm 跨 realm 对象原型不同，strict deepEqual 会挂；包一层 clone 回本 realm
export const planFill = (...a) => structuredClone(fr.planFill(...a));
