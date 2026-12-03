// cow-x options — T-10: 统一 storage 区域
import { normalizeConfig, buildSavePayload, permissionPatternFor } from './lib/config.js';
import { collectPersonas } from './lib/personas-text.js';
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
  $('[name=uiLang]').value = c.uiLang || 'zh';
  for (const p of c.personas) addPersonaCard(p.name, p.text);
  if (!c.personas.length) addPersonaCard('', '');
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const result = buildSavePayload({
    baseUrl: fd.get('baseUrl'),
    model: fd.get('model'),
    apiKey: fd.get('apiKey'),
    uiLang: fd.get('uiLang'),
    personas: collectPersonas([...document.querySelectorAll('.persona-item')].map(el => ({
      name: el.querySelector('.p-name').value,
      text: el.querySelector('.p-text').value,
    }))),
  });
  if (!result.ok) { alert(msg('errInvalidBaseUrl', 'Invalid URL: any https address works; http only on 127.0.0.1 or localhost')); return; }
  // 云 API：先向用户申请该域名访问权（宽权限已移入 optional_host_permissions）
  const pattern = permissionPatternFor(result.payload.baseUrl);
  if (pattern && chrome.permissions?.request) {
    const granted = await chrome.permissions.request({ origins: [pattern] });
    if (!granted) { alert(msg('errPermissionDenied', 'Permission denied: the extension cannot call this API without access to its address')); return; }
  }
  await writeConfig(chrome, result.payload);
  alert(msg('saved', 'Saved'));
});

function addPersonaCard(name, text) {
  const div = document.createElement('div');
  div.className = 'persona-item';
  const row = document.createElement('div');
  row.className = 'row';
  const nameInput = document.createElement('input');
  nameInput.className = 'p-name';
  nameInput.placeholder = msg('personaNamePlaceholder', 'Persona name');
  nameInput.value = name;
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'del-persona';
  del.textContent = msg('delPersonaBtn', 'Delete');
  del.addEventListener('click', () => div.remove());
  row.append(nameInput, del);
  const ta = document.createElement('textarea');
  ta.className = 'p-text';
  ta.rows = 6;
  ta.placeholder = msg('personaTextPlaceholder', 'Identity, tone and reply strategy...');
  ta.value = text;
  div.append(row, ta);
  $('#persona-list').append(div);
}

$('#add-persona').addEventListener('click', () => addPersonaCard('', ''));

load();