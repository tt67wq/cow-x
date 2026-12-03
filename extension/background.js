// cow-x background service worker — T-5 总装 / T-9 去 issue-5
import { generateCandidates } from './lib/generate.js';
import { readConfig } from './lib/storage.js';
import { validateMsg } from './lib/messages.js';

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
    sendResponse({ success: false, error: chrome.i18n.getMessage('errInvalidMessage') });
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

  sendResponse({ success: false, error: chrome.i18n.getMessage('errUnknownMsgType') });
  return false;
});

async function handleGenerate(msg, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error(chrome.i18n.getMessage('errNoActiveTab'));

    const post = await callInPage(tab.id, 'extractPost');
    if (!post || !post.text) {
      const d = await callInPage(tab.id, 'diagnosePage').catch(() => null);
      throw new Error(chrome.i18n.getMessage('errReadPostFailed') + JSON.stringify(d));
    }

    const cfg = await readConfig(chrome);

    const candidates = await generateCandidates(
      { post: post.lang && post.lang !== 'zh' ? post.text + '\n\n[帖子原文语言标记: ' + post.lang + ']' : post.text, style: msg.style, persona: cfg.persona },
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
    if (!tab) throw new Error(chrome.i18n.getMessage('errNoActiveTab'));

    const result = await callInPage(tab.id, 'fillReply', [msg.draft]);

    if (result?.success) {
      sendResponse({ success: true });
    } else {
      // inject 纯函数返回固定英文 reason, 在此映射到 i18n 文案, 未知 reason 走通用兜底
      const errs = { 'textbox not found': chrome.i18n.getMessage('errTextboxNotFound'), 'text already present': chrome.i18n.getMessage('errTextPresent') };
      sendResponse({ success: false, error: errs[result?.reason] || chrome.i18n.getMessage('errFillFailed') });
    }
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}