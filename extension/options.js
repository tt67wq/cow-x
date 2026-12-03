// cow-x options — T-10: 统一 storage 区域
import { normalizeConfig, buildSavePayload } from './lib/config.js';
import { readConfig, writeConfig } from './lib/storage.js';

const $ = s => document.querySelector(s);

function initI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = chrome.i18n.getMessage(el.dataset.i18nPlaceholder);
  });
}

async function load() {
  initI18n();
  const c = await readConfig(chrome);
  $('[name=baseUrl]').value = c.baseUrl;
  $('[name=model]').value = c.model;
  $('[name=apiKey]').value = c.apiKey;
  $('[name=persona]').value = c.persona;
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const result = buildSavePayload({
    baseUrl: fd.get('baseUrl'),
    model: fd.get('model'),
    apiKey: fd.get('apiKey'),
    persona: fd.get('persona') || '',
  });
  if (!result.ok) { alert(chrome.i18n.getMessage('errInvalidBaseUrl')); return; }
  await writeConfig(chrome, result.payload);
  alert(chrome.i18n.getMessage('saved'));
});

load();