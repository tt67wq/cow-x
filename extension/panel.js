// cow-x side panel — T-10: 统一 storage 区域
import { makeGenerateMsg, makeFillMsg } from './lib/messages.js';
import { readConfig } from './lib/storage.js';

const $ = (id) => document.getElementById(id);
const styleSelect = $('style-select');
const ideaInput = $('idea-input');
const generateBtn = $('generate-btn');
const draftArea = $('draft-area');
const fillBtn = $('fill-btn');
const errorDiv = $('error');

let draft = '';

// --- init ---

async function init() {
  try {
    const cfg = await readConfig(chrome);
    const styles = Array.isArray(cfg.styles) ? cfg.styles.filter(Boolean) : [];
    styleSelect.innerHTML = styles.length
      ? styles.map((s, i) => '<option value="' + esc(s) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(s) + '</option>').join('')
      : '<option value="">默认</option>';
  } catch {
    // storage 不可用时降级
  }
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.style.display = 'block';
  setTimeout(() => { errorDiv.style.display = 'none'; }, 6000);
}

function setLoading(loading) {
  generateBtn.disabled = loading;
  generateBtn.innerHTML = loading
    ? '<span class="spinner"></span>生成中…'
    : '生成回复草稿';
}

// --- events ---

generateBtn.addEventListener('click', async () => {
  const style = styleSelect.value;
  const idea = ideaInput.value.trim();

  setLoading(true);
  errorDiv.style.display = 'none';
  draftArea.classList.add('hidden');
  fillBtn.classList.add('hidden');
  draft = '';

  try {
    const response = await chrome.runtime.sendMessage(
      makeGenerateMsg({ style, idea }),
    );
    if (response.success) {
      draft = response.draft;
      draftArea.textContent = draft;
      draftArea.classList.remove('hidden');
      fillBtn.classList.remove('hidden');
    } else {
      showError(response.error || '生成失败');
    }
  } catch (e) {
    showError(e.message || '连接 background 失败，请确认插件已加载');
  } finally {
    setLoading(false);
  }
});

fillBtn.addEventListener('click', async () => {
  if (!draft) return;
  fillBtn.disabled = true;
  fillBtn.innerHTML = '<span class="spinner"></span>填入中…';

  try {
    const response = await chrome.runtime.sendMessage(
      makeFillMsg({ draft }),
    );
    if (response.success) {
      fillBtn.innerHTML = '<span class="status-ok">✓ 已填入</span>';
      fillBtn.disabled = true;
    } else {
      showError(response.error || '填入失败');
      fillBtn.disabled = false;
      fillBtn.textContent = '填入回复框';
    }
  } catch (e) {
    showError(e.message || '填入失败');
    fillBtn.disabled = false;
    fillBtn.textContent = '填入回复框';
  }
});

init();
