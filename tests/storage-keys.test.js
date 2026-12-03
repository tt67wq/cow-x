// T-10 红测试：拷入 tests/storage-keys.test.js（ISSUE-6）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_AREA, CONFIG_KEYS, readConfig, writeConfig } from '../extension/lib/storage.js';

test('读写同一区域同一键集', async () => {
  assert.equal(STORAGE_AREA, 'local');
  const store = {};
  const fakeChrome = { storage: { local: {
    get: async (keys) => Object.fromEntries(keys.filter(k => k in store).map(k => [k, store[k]])),
    set: async (obj) => Object.assign(store, obj),
  } } };
  await writeConfig(fakeChrome, { baseUrl: 'http://127.0.0.1:1234', model: 'm', apiKey: 'k' });
  const c = await readConfig(fakeChrome);
  assert.equal(c.baseUrl, 'http://127.0.0.1:1234');
  assert.equal(c.model, 'm');
});
