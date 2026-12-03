import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../extension/options.html', import.meta.url), 'utf8');

test('options 有样式与卡片结构，label 不嵌套错位', () => {
  assert.ok(html.includes('<style>'), '无样式');
  assert.ok(html.includes('class="field"') || html.includes('class="card"'), '无结构化布局');
  // 每个 label 独立成块：不允许 </label> 前出现另一个 <label>
  const opens = (html.match(/<label/g) || []).length;
  const closes = (html.match(/<\/label>/g) || []).length;
  assert.equal(opens, closes);
  assert.ok(!/<label[^>]*>(?:(?!<\/label>)[\s\S])*<label/.test(html), 'label 嵌套');
});
test('表单字段名不变（不破坏 options.js 接线）', () => {
  for (const n of ['baseUrl','model','apiKey','persona','styles']) {
    assert.ok(html.includes(`name="${n}"`), n);
  }
  assert.ok(html.includes('data-i18n="saveBtn"'));
});
