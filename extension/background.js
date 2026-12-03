// cow-x background service worker — T-5 总装 / T-9 去 issue-5
import { generateCandidates } from './lib/generate.js';
import { readConfig } from './lib/storage.js';
import { validateMsg } from './lib/messages.js';
import { createT } from './lib/i18n.js';

// 应用语言随配置走（handleGenerate 里刷新）；默认中文
let t = createT('zh');
const msg = (key, fallback) => t(key, fallback);

// --- 页面注入：先 files 注册 inject/ 模块全局入口，再 func 调用（MV3 files 注入无返回值）---

async function callInPage(tabId, name, args = []) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['inject/read-post.js', 'inject/fill-reply.js'],
  });
  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (n, a) => globalThis.cowX[n](a ?? document),
    args: args[0] === undefined ? [name] : [name, args[0]], // args 数组禁止 undefined 元素
  });
  return result?.result;
}

// 真 Chrome 走侧边栏；无 sidePanel API 的浏览器（ego-lite）走 action popup（manifest default_popup）
if (chrome.sidePanel) {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
}

// --- 消息路由 ---

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!validateMsg(msg)) {
    sendResponse({ success: false, error: msg('errInvalidMessage', 'errInvalidMessage') });
    return false;
  }

  if (msg.type === 'generate') {
    handleGenerate(msg, sendResponse);
    return true; // 异步响应
  }

  if (msg.type === 'fill') {
    handleFill(msg, sendResponse);
    return true;
  }

  sendResponse({ success: false, error: msg('errUnknownMsgType', 'unknown message type') });
  return false;
});

async function handleGenerate(msg, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error(msg('errNoActiveTab', 'no active tab'));

    const post = await callInPage(tab.id, 'extractPost');
    if (!post || !post.text) {
      const d = await callInPage(tab.id, 'diagnosePage').catch(() => null);
      throw new Error(msg('errReadPostFailed', 'Unable to read post | diagnostic: ') + JSON.stringify(d));
    }

    const cfg = await readConfig(chrome);
    t = createT(cfg.uiLang === 'en' ? 'en' : 'zh');

    const candidates = await generateCandidates(
      { post: post.lang && post.lang !== 'zh' ? post.text + '\n\n[帖子原文语言标记: ' + post.lang + ']' : post.text, style: msg.style, persona: msg.persona },
      cfg,
    );

    sendResponse({ success: true, candidates });
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}

async function handleFill(msg, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error(msg('errNoActiveTab', 'no active tab'));

    const result = await callInPage(tab.id, 'fillReply', [msg.draft]);

    if (result?.success) {
      sendResponse({ success: true });
    } else {
      // inject 纯函数返回固定英文 reason, 在此映射到 i18n 文案, 未知 reason 走通用兜底
      const errs = { 'textbox not found': msg('errTextboxNotFound', 'Reply box not found'), 'text already present': msg('errTextPresent', 'Reply box already has text') };
      sendResponse({ success: false, error: errs[result?.reason] || msg('errFillFailed', 'Fill failed') });
    }
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}