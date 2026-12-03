// T-910-test 契约测试：拷自 .agents/tasks/T-10/red-test.js，加边界补测
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_AREA, CONFIG_KEYS, readConfig, writeConfig } from '../extension/lib/storage.js';

function fakeChrome(initial = {}) {
  const store = { ...initial };
  return {
    storage: {
      local: {
        get: async (keys) => {
          const result = {};
          for (const k of keys) if (k in store) result[k] = store[k];
          return result;
        },
        set: async (obj) => Object.assign(store, obj),
      },
    },
  };
}

// --- 原 red-test 断言 ---

test('读写同一区域同一键集', async () => {
  assert.equal(STORAGE_AREA, 'local');
  assert.deepEqual(CONFIG_KEYS, ['baseUrl', 'model', 'apiKey', 'styles', 'persona']);
  const chrome = fakeChrome();
  await writeConfig(chrome, { baseUrl: 'http://127.0.0.1:1234', model: 'm', apiKey: 'k' });
  const c = await readConfig(chrome);
  assert.equal(c.baseUrl, 'http://127.0.0.1:1234');
  assert.equal(c.model, 'm');
});

// --- 边界补测 ---

test('空 storage 读回默认值', async () => {
  const chrome = fakeChrome();
  const c = await readConfig(chrome);
  assert.equal(c.baseUrl, 'http://127.0.0.1:3425');
  assert.equal(c.model, 'dewu/qwen4-max');
  assert.equal(c.apiKey, 'magpie');
  assert.deepEqual(c.styles, []);
});

test('writeConfig roundtrip 含 styles', async () => {
  const chrome = fakeChrome();
  await writeConfig(chrome, {
    baseUrl: 'http://localhost:8080',
    model: 'qwen',
    apiKey: 'sk-xxx',
    styles: ['友好', '尖锐'],
  });
  const c = await readConfig(chrome);
  assert.equal(c.baseUrl, 'http://localhost:8080');
  assert.equal(c.model, 'qwen');
  assert.equal(c.apiKey, 'sk-xxx');
  // styles 已升级为 {name,prompt} 对象；旧 string[] 读时自动迁移
  assert.deepEqual(c.styles, [{ name: '友好', prompt: '友好' }, { name: '尖锐', prompt: '尖锐' }]);
});

test('baseUrl 尾斜杠被 normalizeConfig 去掉', async () => {
  const chrome = fakeChrome();
  await writeConfig(chrome, { baseUrl: 'http://127.0.0.1:11434/' });
  const c = await readConfig(chrome);
  assert.equal(c.baseUrl, 'http://127.0.0.1:11434');
});

test('styles 非数组时容错为 []', async () => {
  const chrome = fakeChrome({ styles: 'bad' });
  const c = await readConfig(chrome);
  assert.deepEqual(c.styles, []);
});

test('部分键缺失时补默认值', async () => {
  const chrome = fakeChrome({ baseUrl: 'http://localhost:1234' });
  const c = await readConfig(chrome);
  assert.equal(c.baseUrl, 'http://localhost:1234');
  assert.equal(c.model, 'dewu/qwen4-max'); // 默认
  assert.equal(c.apiKey, 'magpie');       // 默认
});