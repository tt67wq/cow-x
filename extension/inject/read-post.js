/**
 * 从 X 页面 DOM 抓取帖子数据。
 * 注入入口薄壳：executeScript 时以 document 为 root 调用；
 * 返回结果经 structured clone 回传 service worker。
 *
 * @param {Element|null} rootEl - DOM 根节点
 * @returns {{text: string, author: string, context: string[]}|null}
 */
export function extractPost(rootEl) {
  if (!rootEl || typeof rootEl.querySelector !== 'function') return null;
  // 所有帖子（article[data-testid="tweet"]）
  const allTweets = rootEl.querySelectorAll('[data-testid="tweet"]');
  // 无 article 包裹时，直接查找 tweetText（简化 mock / 单帖场景）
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
  // 主帖：详情页主帖 article 带 tabindex="-1"（回复没有），避免被排在主帖之后的回复干扰（ISSUE-4）
  // shortcut: X 改版可能移除 tabindex，届时 fallback 到旧行为（最后一条 tweet），需回归 ISSUE-4
  const mainTweet = allTweets.find(t => t.getAttribute('tabindex') === '-1')
    || allTweets[allTweets.length - 1];
  // 正文（主帖范围内查找）
  const textEl = mainTweet.querySelector('[data-testid="tweetText"]');
  const text = textEl ? textEl.textContent.trim() : '';
  // 作者（主帖范围内查找）
  const authorEl = mainTweet.querySelector('[data-testid="User-Name"]');
  const author = authorEl ? authorEl.textContent.trim() : '';
  // 上文（主帖之前的帖子正文）
  const context = [];
  const mainIndex = allTweets.indexOf(mainTweet);
  for (let i = 0; i < mainIndex; i++) {
    const te = allTweets[i].querySelector('[data-testid="tweetText"]');
    if (te) context.push(te.textContent.trim());
  }
  return { text, author, context };
}

// files 注入入口：注册到页面全局，供 executeScript func 二次调用（幂等）
globalThis.cowX = Object.assign(globalThis.cowX || {}, { extractPost });
