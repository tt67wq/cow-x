/**
 * 从 X 页面 DOM 抓取帖子数据。
 * 注入入口薄壳：executeScript 时以 document 为 root 调用；
 * 返回结果经 structured clone 回传 service worker。
 *
 * @param {Element|null} rootEl - DOM 根节点
 * @returns {{text: string, author: string, context: string[]}|null}
 */
function extractPost(rootEl) {
  if (!rootEl || typeof rootEl.querySelector !== 'function') return null;
  // 所有帖子（article[data-testid="tweet"]）
  const allTweets = Array.from(rootEl.querySelectorAll('[data-testid="tweet"]')); // NodeList 无数组方法
  // 无 testid（ego-lite 等浏览器剥掉 data-testid）：降级用 article + lang[dir] 结构
  if (!allTweets.length) {
    const textEl = rootEl.querySelector('[data-testid="tweetText"]');
    if (textEl) {
      const authorEl = rootEl.querySelector('[data-testid="User-Name"]');
      return { text: textEl.textContent.trim(), author: authorEl ? authorEl.textContent.trim() : '', context: [] };
    }
    return extractFromArticles(rootEl);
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
// 无 data-testid 的降级路径：article 即帖子；正文 = lang[dir] 块；作者 = 主页链接文本
// shortcut: 依赖 X 的 lang/dir 正文标记与 /status/ 链接结构，改版需回归
function extractFromArticles(rootEl) {
  const arts = Array.from(rootEl.querySelectorAll('article'));
  if (!arts.length) return null;
  const main = arts.find(a => a.getAttribute('tabindex') === '-1') || arts[0];
  const textOf = (a) => Array.from(a.querySelectorAll('[lang][dir]'))
    .map(e => e.textContent.trim()).filter(Boolean).join('');
  const authorOf = (a) => {
    const link = Array.from(a.querySelectorAll('a[href]'))
      .find(x => /^\/[A-Za-z0-9_]+$/.test(x.getAttribute('href') || ''));
    return link ? link.textContent.trim() : '';
  };
  const text = textOf(main);
  if (!text) return null;
  const idx = arts.indexOf(main);
  const langEl = main.querySelector('[lang]');
  const lang = langEl ? langEl.getAttribute('lang') : '';
  return { text, author: authorOf(main), context: arts.slice(0, idx).map(textOf).filter(Boolean), lang };
}

// 诊断：读不到帖子时回报页面真实结构（testid 分布 + article 数）
function diagnosePage(rootEl) {
  const root = rootEl || document;
  const ids = {};
  root.querySelectorAll('[data-testid]').forEach(e => {
    const k = e.getAttribute('data-testid');
    ids[k] = (ids[k] || 0) + 1;
  });
  const top = Object.entries(ids).sort((a, b) => b[1] - a[1]).slice(0, 25);
  return {
    url: location.href,
    articles: root.querySelectorAll('article').length,
    testids: top.map(([k, n]) => k + ':' + n).join(', '),
    bodyLen: (root.body ? root.body.innerText : '').length,
  };
}

globalThis.cowX = Object.assign(globalThis.cowX || {}, { extractPost, diagnosePage });
