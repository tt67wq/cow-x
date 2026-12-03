import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSavePayload } from '../extension/lib/config.js';
import { parseStyles, serializeStyles } from '../extension/lib/styles-text.js';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('parseStyles: 名称|提示词 每行一条，容错空行/无竖线/重名', () => {
  const r = parseStyles('毒舌 | 犀利吐槽，一针见血\n\n温和治愈|共情为主，语气柔软\n坏行没有竖线\n毒舌 | 重复名字取后者');
  assert.equal(r.length, 2);
  assert.deepEqual(r[0], { name: '毒舌', prompt: '重复名字取后者' }); // 重名取后者
  assert.equal(r[1].name, '温和治愈');
});
test('serializeStyles 往返一致', () => {
  const s = [{ name: 'a', prompt: 'x | y' }];
  assert.deepEqual(parseStyles(serializeStyles(s)), [{ name: 'a', prompt: 'x | y' }]);
});
test('buildSavePayload 保留 styles（对象数组）', () => {
  const r = buildSavePayload({ baseUrl: 'http://127.0.0.1:3425', styles: [{ name: 'a', prompt: 'b' }] });
  assert.ok(r.ok);
  assert.deepEqual(r.payload.styles, [{ name: 'a', prompt: 'b' }]);
});
test('normalizeConfig 兼容旧 string[] → 对象数组', async () => {
  const { normalizeConfig } = await import('../extension/lib/config.js');
  const c = normalizeConfig({ styles: ['旧字符串风格'] });
  assert.deepEqual(c.styles, [{ name: '旧字符串风格', prompt: '旧字符串风格' }]);
});
test('panel 恢复下拉：选项来自 cfg.styles，选中传 prompt', () => {
  const html = read('extension/panel.html');
  assert.ok(html.includes('style-select'));
  const js = read('extension/panel.js');
  assert.match(js, /cfg\.styles/);
  assert.match(js, /makeGenerateMsg\(\{ style:/);
});
test('options 有 styles 编辑框', () => {
  assert.ok(read('extension/options.html').includes('name="styles"'));
});
