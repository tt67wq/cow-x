// cow-x background service worker — T-5 总装 / T-9 去 issue-5
import { generate } from './lib/generate.js';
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
    args: [name, args[0]],
  });
  return result?.result;
}

// 点工具栏图标直接打开侧边栏（setPanelBehavior + onClicked 双保险）
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
});

// --- 消息路由 ---

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!validateMsg(msg)) {
    sendResponse({ success: false, error: 'invalid message' });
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

  sendResponse({ success: false, error: 'unknown message type' });
  return false;
});

async function handleGenerate(msg, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error('no active tab');

    const post = await callInPage(tab.id, 'extractPost');
    if (!post || !post.text) throw new Error('无法读取帖子');

    const cfg = await readConfig(chrome);

    const draft = await generate(
      { post: post.text, style: msg.style, idea: msg.idea },
      cfg,
    );

    sendResponse({ success: true, draft });
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}

async function handleFill(msg, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error('no active tab');

    const result = await callInPage(tab.id, 'fillReply', [msg.draft]);

    if (result?.success) {
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, error: result?.reason || '填入失败' });
    }
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}
