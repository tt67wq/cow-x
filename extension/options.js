// cow-x options — 薄壳读写 chrome.storage.local，逻辑在 lib/config.js
import { normalizeConfig } from './lib/config.js';

const $ = s => document.querySelector(s);

async function load() {
  const raw = await chrome.storage.local.get(['baseUrl', 'model', 'apiKey', 'styles']);
  const c = normalizeConfig(raw);
  $('[name=baseUrl]').value = c.baseUrl;
  $('[name=model]').value = c.model;
  $('[name=apiKey]').value = c.apiKey;
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  await chrome.storage.local.set({
    baseUrl: fd.get('baseUrl'),
    model: fd.get('model'),
    apiKey: fd.get('apiKey'),
  });
  alert('已保存');
});

load();