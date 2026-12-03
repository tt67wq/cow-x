// S-5-rt: 防漂移 — background reason 映射表覆盖 inject 全部 failure reason 字面量
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// 从 inject/fill-reply.js 抠出 failure 路径上的 reason 字面量（success: false 的 reason + skip action 的 reason）
function extractFailureReasons(src) {
  const reasons = new Set();
  // 直接 success: false, reason: '...'
  const reDirect = /success:\s*false\s*,\s*reason:\s*'([^']+)'/g;
  let m;
  while ((m = reDirect.exec(src)) !== null) reasons.add(m[1]);
  // planFill 的 skip reason（最终经 plan.action==='skip' 变成 success:false）
  const reSkip = /action:\s*'skip'\s*,\s*reason:\s*'([^']+)'/g;
  while ((m = reSkip.exec(src)) !== null) reasons.add(m[1]);
  return [...reasons].sort();
}

// 从 background.js 抠出映射表的键（errs 对象的 key，非 getMessage 的参数）
function extractMappingKeys(src) {
  const m = src.match(/errs\s*=\s*\{([^}]+)\}/);
  if (!m) return [];
  // 匹配对象 key: 'xxx': 形式
  const re = /'([^']+)'\s*:/g;
  let mm;
  const keys = [];
  while ((mm = re.exec(m[1])) !== null) keys.push(mm[1]);
  return keys.sort();
}

test('background reason 映射覆盖 inject 全部 failure reason', () => {
  const reasons = extractFailureReasons(read('extension/inject/fill-reply.js'));
  const mapped = extractMappingKeys(read('extension/background.js'));
  assert.ok(reasons.length > 0, 'inject 至少有一个 failure reason');
  for (const r of reasons) {
    assert.ok(mapped.includes(r), `reason "${r}" 未映射`);
  }
});

test('inject reason 变更时 background 映射无冗余死键', () => {
  const reasons = extractFailureReasons(read('extension/inject/fill-reply.js'));
  const mapped = extractMappingKeys(read('extension/background.js'));
  for (const k of mapped) {
    assert.ok(reasons.includes(k), `映射键 "${k}" 在 inject 中未使用（死键）`);
  }
});
