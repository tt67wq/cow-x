// cow-x panel：3 候选卡片，点选即复制（非中文附译文）
import { makeGenerateMsg } from './lib/messages.js';
import { readConfig } from './lib/storage.js';

const $ = (id) => document.getElementById(id);
const styleSelect = $('style-select');
const generateBtn = $('generate-btn');
const cardsDiv = $('candidates');
const copiedTip = $('copied-tip');
const errorDiv = $('error');

function initI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = chrome.i18n.getMessage(el.dataset.i18nPlaceholder);
  });
}

async function init() {
  initI18n();
  try {
    const cfg = await readConfig(chrome);
    const styles = Array.isArray(cfg.styles) ? cfg.styles.filter(Boolean) : [];
    styleSelect.innerHTML = styles.length
      ? styles.map((s, i) => '<option value="' + esc(s) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(s) + '</option>').join('')
      : '<option value="">' + esc(chrome.i18n.getMessage('styleDefault')) + '</option>';
  } catch { /* graceful degrade when storage unavailable */ }
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.style.display = 'block';
  setTimeout(() => { errorDiv.style.display = 'none'; }, 8000);
}

function setLoading(loading) {
  generateBtn.disabled = loading;
  generateBtn.innerHTML = loading
    ? '<span class="spinner"></span>' + esc(chrome.i18n.getMessage('generating'))
    : esc(chrome.i18n.getMessage('generateBtn'));
}

function renderCandidates(list) {
  cardsDiv.innerHTML = '';
  list.forEach((c) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div class="text">' + esc(c.text) + '</div>'
      + (c.zh ? '<div class="zh">' + esc(c.zh) + '</div>' : '')
      + '<div class="reason">' + esc(c.reason) + '</div>';
    card.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(c.text);
        cardsDiv.querySelectorAll('.card').forEach(x => x.classList.remove('picked'));
        card.classList.add('picked');
        copiedTip.classList.remove('hidden');
      } catch (e) {
        showError(chrome.i18n.getMessage('copyFailed') + (e.message || e));
      }
    });
    cardsDiv.appendChild(card);
  });
}

generateBtn.addEventListener('click', async () => {
  setLoading(true);
  errorDiv.style.display = 'none';
  cardsDiv.innerHTML = '';
  copiedTip.classList.add('hidden');
  try {
    const response = await chrome.runtime.sendMessage(makeGenerateMsg({ style: styleSelect.value }));
    if (response.success && Array.isArray(response.candidates)) {
      renderCandidates(response.candidates);
    } else {
      showError(response.error || chrome.i18n.getMessage('generateFailed'));
    }
  } catch (e) {
    showError(e.message || chrome.i18n.getMessage('bgConnectFailed'));
  } finally {
    setLoading(false);
  }
});

init();