// T-2: 填框注入脚本 — 纯决策函数 + 注入薄壳

/** @param {{ exists: boolean, text: string }} boxState @param {string} draft */
function planFill(boxState, draft) {
  if (!boxState.exists) return { action: 'skip', reason: 'textbox not found' };
  if (boxState.text) return { action: 'skip', reason: 'text already present' };
  return { action: 'insert', reason: 'empty' };
}

/** 注入薄壳：找 X 回复框，focus 后 execCommand insertText */
function fillReply(draft) {
  // ego-lite 剥 data-testid：降级找任意 role=textbox（X 回复框是 contenteditable div）
  const box = document.querySelector('div[role=textbox][data-testid^=tweetTextarea]')
    || document.querySelector('div[role=textbox][contenteditable=true]')
    || document.querySelector('div[role=textbox]');
  if (!box) return { success: false, reason: 'textbox not found' };

  const state = { exists: true, text: box.textContent || '' };
  const plan = planFill(state, draft);
  if (plan.action === 'skip') return { success: false, reason: plan.reason };

  box.focus();
  document.execCommand('insertText', false, draft);
  return { success: true };
}
// files 注入入口：注册到页面全局，供 executeScript func 二次调用（幂等）
globalThis.cowX = Object.assign(globalThis.cowX || {}, { fillReply, planFill });
