import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('lib/i18n.js: 打包语言包直读，uiLang 决定文案，不依赖 chrome.i18n', async () => {
  const { createT } = await import('../extension/lib/i18n.js');
  const zh = createT('zh');
  const en = createT('en');
  assert.equal(zh('generateBtn'), '生成 3 条候选');
  assert.equal(en('generateBtn'), 'Generate 3 candidates');
  // 未知键回退英文包，再回退 key 本身
  assert.equal(zh('noSuchKey_xyz'), 'noSuchKey_xyz');
});

test('panel/options/background 全部改用 createT（不再依赖 getMessage 空串兜底）', () => {
  for (const f of ['extension/panel.js', 'extension/options.js', 'extension/background.js']) {
    const s = readFileSync(f, 'utf8');
    assert.match(s, /createT/, f + ' 未接 createT');
  }
});

test('语言包以 JS 模块打包（ego-lite getMessage 失效也能显示中文）', async () => {
  const { PACKS } = await import('../extension/lib/i18n-packs.js');
  assert.ok(PACKS.zh.generateBtn && PACKS.en.generateBtn);
  // 与 _locales JSON 同步（防漂移）
  const zhJson = JSON.parse(readFileSync('extension/_locales/zh_CN/messages.json', 'utf8'));
  for (const k of Object.keys(zhJson)) assert.equal(PACKS.zh[k], zhJson[k].message, '键漂移: ' + k);
});
