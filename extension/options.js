// cow-x options — T-10: 统一 storage 区域
import { normalizeConfig, buildSavePayload } from './lib/config.js';
import { parseStyles, serializeStyles } from './lib/styles-text.js';
import { readConfig, writeConfig } from './lib/storage.js';

const $ = s => document.querySelector(s);

// ego-lite 等浏览器 getMessage 可能返回空串：空值保留 HTML 内置英文文案
const msg = (key, fallback) => (chrome.i18n?.getMessage(key) || fallback);

function initI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const t = chrome.i18n?.getMessage(el.dataset.i18n);
    if (t) el.textContent = t;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const t = chrome.i18n?.getMessage(el.dataset.i18nPlaceholder);
    if (t) el.placeholder = t;
  });
}

async function load() {
  initI18n();
  const c = await readConfig(chrome);
  $('[name=baseUrl]').value = c.baseUrl;
  $('[name=model]').value = c.model;
  $('[name=apiKey]').value = c.apiKey;
  $('[name=persona]').value = c.persona;
  $('[name=styles]').value = serializeStyles(c.styles);
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const result = buildSavePayload({
    baseUrl: fd.get('baseUrl'),
    model: fd.get('model'),
    apiKey: fd.get('apiKey'),
    persona: fd.get('persona') || '',
    styles: parseStyles($('[name=styles]').value),
  });
  if (!result.ok) { alert(msg('errInvalidBaseUrl', 'Only local addresses (127.0.0.1 or localhost) are allowed')); return; }
  await writeConfig(chrome, result.payload);
  alert(msg('saved', 'Saved'));
});

load();