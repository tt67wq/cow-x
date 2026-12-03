import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeConfig, buildSavePayload } from '../extension/lib/config.js';
import { parsePersonas, serializePersonas } from '../extension/lib/personas-text.js';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('parsePersonas: === 名称 分段，多行正文', () => {
  const r = parsePersonas('=== 塔罗同好\n温和自嘲。\n策略：共情+提问\n=== 毒舌程序员\n犀利吐槽');
  assert.equal(r.length, 2);
  assert.equal(r[0].name, '塔罗同好');
  assert.ok(r[0].text.includes('策略：共情+提问'));
  assert.equal(r[1].text, '犀利吐槽');
});
test('serializePersonas 往返一致；无标题前导文本忽略', () => {
  const ps = [{ name: 'a', text: 'x\ny' }];
  assert.deepEqual(parsePersonas(serializePersonas(ps)), ps);
  assert.deepEqual(parsePersonas('没有标题的散文本'), []);
});
test('normalizeConfig: personas 数组；旧 persona 字符串自动迁移为「默认」人设', () => {
  const c = normalizeConfig({ persona: '旧人设文本' });
  assert.deepEqual(c.personas, [{ name: '默认', text: '旧人设文本' }]);
  const c2 = normalizeConfig({ personas: [{ name: 'n', text: 't' }] });
  assert.deepEqual(c2.personas, [{ name: 'n', text: 't' }]);
});
test('buildSavePayload 保留 personas', () => {
  const r = buildSavePayload({ baseUrl: 'http://localhost:3425', personas: [{ name: 'n', text: 't' }] });
  assert.ok(r.ok && Array.isArray(r.payload.personas));
});
test('panel 下拉是 personas（value=name），发送选中人设全文', () => {
  const js = read('extension/panel.js');
  assert.match(js, /cfg\.personas/);
  assert.match(js, /persona:/);
  assert.ok(!js.includes('styleSelect') || js.includes('personaSelect'));
});
test('options 无独立 styles 框，有 personas 编辑框', () => {
  const html = read('extension/options.html');
  assert.ok(html.includes('name="personas"'));
  assert.ok(!html.includes('name="styles"'));
});
test('background 用选中 persona 而非 cfg.persona', () => {
  const s = read('extension/background.js');
  assert.match(s, /persona: msg\.persona/);
});

test('有自定义人设时下拉不出现合成 Default 项', () => {
  const js = read('extension/panel.js');
  // Default option only in the empty-personas branch
  assert.match(js, /personas\.length\s*\?|if\s*\(personas\.length\)|personas\.length === 0|!personas\.length/);
  const i = js.indexOf('personaDefault');
  const ctx = js.slice(Math.max(0, i - 260), i);
  assert.ok(/length/.test(ctx), 'Default 项未按 personas 为空条件分支');
});
