// cow-x panel：3 候选卡片，点选即复制（非中文附译文）
import { makeGenerateMsg } from './lib/messages.js';
import { readConfig } from './lib/storage.js';

const $ = (id) => document.getElementById(id);
const styleSelect = $('style-select');
const generateBtn = $('generate-btn');
const cardsDiv = $('candidates');
const copiedTip = $('copied-tip');
const errorDiv = $('error');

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

async function init() {
  initI18n();
  try {
    const cfg = await readConfig(chrome);
    const styles = Array.isArray(cfg.styles) ? cfg.styles.filter(s => s && s.name && s.prompt) : [];
    styleSelect.innerHTML = '<option value="">' + esc(msg('styleDefault', 'Default')) + '</option>'
      + styles.map(s => '<option value="' + esc(s.prompt) + '">' + esc(s.name) + '</option>').join('');
    if (!styles.length) styleSelect.closest('label')?.remove(), styleSelect.previousElementSibling?.remove?.();
  } catch { /* storage unavailable */ }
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
    ? '<span class="spinner"></span>' + esc(msg('generating', 'Generating…'))
    : esc(msg('generateBtn', 'Generate 3 candidates'));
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
        showError(msg('copyFailed', 'Copy failed: ') + (e.message || e));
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
      showError(response.error || msg('generateFailed', 'Generation failed'));
    }
  } catch (e) {
    showError(e.message || msg('bgConnectFailed', 'Cannot reach background; is the extension loaded?'));
  } finally {
    setLoading(false);
  }
});

init();