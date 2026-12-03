import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('options 无 === 大文本框，有结构化容器与添加按钮', () => {
  const html = read('extension/options.html');
  assert.ok(!html.includes('name="personas"'), '仍有 === textarea');
  assert.ok(html.includes('id="persona-list"'), '无人设列表容器');
  assert.ok(html.includes('id="add-persona"'), '无添加按钮');
});
test('options.js 动态建卡：名称 input + 正文 textarea + 删除；保存收集为数组', () => {
  const js = read('extension/options.js');
  assert.match(js, /persona-list/);
  assert.match(js, /add-persona/);
  assert.match(js, /collectPersonas|\.map\(/);
  assert.ok(!js.includes('parsePersonas'), '仍走 === 解析');
});
test('collectPersonas 纯函数：过滤空名/空文，trim', async () => {
  const { collectPersonas } = await import('../extension/lib/personas-text.js');
  const r = collectPersonas([{ name: ' a ', text: ' x ' }, { name: '', text: 'y' }, { name: 'b', text: '' }]);
  assert.deepEqual(r, [{ name: 'a', text: 'x' }]);
});
