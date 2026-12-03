// S-3-test 边界测试：i18n 语言包完整性 + 引用防漂移（测试者 cow-x-pi2，零依赖）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const en = JSON.parse(read('extension/_locales/en/messages.json'));
const zh = JSON.parse(read('extension/_locales/zh_CN/messages.json'));
const jsFiles = ['background.js', 'panel.js', 'options.js']
  .concat(readdirSync(new URL('../extension/lib', import.meta.url)).filter(f => f.endsWith('.js')).map(f => 'lib/' + f))
  .concat(readdirSync(new URL('../extension/inject', import.meta.url)).filter(f => f.endsWith('.js')).map(f => 'inject/' + f));

test('两语言包每键 message 非空字符串；en 包无中文', () => {
  for (const [name, pack] of [['en', en], ['zh_CN', zh]]) {
    for (const [k, v] of Object.entries(pack)) {
      assert.equal(typeof v.message, 'string', name + ':' + k + ' message 类型');
      assert.ok(v.message.trim().length > 0, name + ':' + k + ' message 非空');
    }
  }
  assert.ok(!/[\u4e00-\u9fff]/.test(JSON.stringify(en)), 'en 包混入中文');
});

test('HTML data-i18n / data-i18n-placeholder 引用的键都存在于两语言包', () => {
  for (const f of ['extension/panel.html', 'extension/options.html']) {
    const keys = [...read(f).matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map(m => m[1]);
    assert.ok(keys.length > 0, f + ' 应有 data-i18n 引用');
    for (const k of keys) {
      assert.ok(k in en, f + ' 引用缺失键(en): ' + k);
      assert.ok(k in zh, f + ' 引用缺失键(zh_CN): ' + k);
    }
  }
});

test('JS getMessage 字面量引用的键都存在于两语言包', () => {
  let n = 0;
  for (const f of jsFiles) {
    for (const m of read('extension/' + f).matchAll(/(?:getMessage|msg)\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      n++;
      assert.ok(m[1] in en, f + ' getMessage 缺失键(en): ' + m[1]);
      assert.ok(m[1] in zh, f + ' getMessage 缺失键(zh_CN): ' + m[1]);
    }
  }
  assert.ok(n >= 10, '应抠到足够多的 getMessage 字面量, 实际 ' + n);
});

test('manifest __MSG_xxx__ 引用的键都存在于两语言包', () => {
  const keys = [...read('extension/manifest.json').matchAll(/__MSG_(\w+)__/g)].map(m => m[1]);
  assert.ok(keys.length >= 2, 'manifest 应有 __MSG__ 引用');
  for (const k of keys) {
    assert.ok(k in en, 'manifest 缺失键(en): ' + k);
    assert.ok(k in zh, 'manifest 缺失键(zh_CN): ' + k);
  }
});

test('background.js 用户可见错误串走 getMessage（源码断言）', () => {
  const src = read('extension/background.js');
  const errLines = src.split('\n').filter(l => /error:|throw new Error/.test(l));
  assert.ok(errLines.length >= 6, '应覆盖全部错误出口, 实际 ' + errLines.length);
  for (const l of errLines) {
    // e.message 来自上方已本地化的 throw；result?.reason 为 inject 透传（存量缺口, 见 test-report-S3.md）
    assert.match(l, /(?:chrome\.i18n\??\.getMessage|msg)\('\w+'|e\.message/, '错误串未走 i18n: ' + l.trim());
  }
  assert.ok(!/error:\s*['"`]/.test(src), 'error payload 出现硬编码字面量');
  assert.ok(!/throw new Error\(\s*['"`]/.test(src), 'throw 出现硬编码字面量');
});
