// cow-x background service worker — T-5 总装
import { generate } from './lib/generate.js';
import { normalizeConfig } from './lib/config.js';
import { validateMsg } from './lib/messages.js';

// --- 注入函数（经 executeScript 序列化到页面上下文中执行）---

/** 在页面中抓取帖子数据，返回 {text, author, context} 或 null */
function injectReadPost() {
  const rootEl = document;

  function extractPost(rootEl) {
    if (!rootEl || typeof rootEl.querySelector !== 'function') return null;
    const allTweets = rootEl.querySelectorAll('[data-testid="tweet"]');
    if (!allTweets.length) {
      const textEl = rootEl.querySelector('[data-testid="tweetText"]');
      if (!textEl) return null;
      const authorEl = rootEl.querySelector('[data-testid="User-Name"]');
      return {
        text: textEl.textContent.trim(),
        author: authorEl ? authorEl.textContent.trim() : '',
        context: [],
      };
    }
    const mainTweet = allTweets[allTweets.length - 1];
    const textEl = mainTweet.querySelector('[data-testid="tweetText"]');
    const text = textEl ? textEl.textContent.trim() : '';
    const authorEl = mainTweet.querySelector('[data-testid="User-Name"]');
    const author = authorEl ? authorEl.textContent.trim() : '';
    const context = [];
    for (let i = 0; i < allTweets.length - 1; i++) {
      const te = allTweets[i].querySelector('[data-testid="tweetText"]');
      if (te) context.push(te.textContent.trim());
    }
    return { text, author, context };
  }

  return extractPost(rootEl);
}

/** 在页面中填入回复草稿 */
function injectFillReply(draft) {
  const box = document.querySelector('div[role=textbox][data-testid^=tweetTextarea]');
  if (!box) return { success: false, reason: 'textbox not found' };
  if (box.textContent) return { success: false, reason: 'text already present' };
  box.focus();
  document.execCommand('insertText', false, draft);
  return { success: true };
}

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

    const [postResult] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: injectReadPost,
    });
    const post = postResult?.result;
    if (!post || !post.text) throw new Error('无法读取帖子');

    const raw = (await chrome.storage.sync.get('config')).config || {};
    const cfg = normalizeConfig(raw);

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

    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: injectFillReply,
      args: [msg.draft],
    });

    if (result?.result?.success) {
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, error: result?.result?.reason || '填入失败' });
    }
  } catch (e) {
    sendResponse({ success: false, error: e.message });
  }
}
