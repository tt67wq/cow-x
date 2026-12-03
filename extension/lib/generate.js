'use strict';

export async function generate({ post, style, idea }, cfg, fetchImpl) {
  const f = fetchImpl || fetch;
  const url = cfg.baseUrl.replace(/\/+$/, '') + '/v1/chat/completions';
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiKey) headers.Authorization = 'Bearer ' + cfg.apiKey;
  const res = await f(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: 'system', content: style },
        { role: 'user', content: post + '\n\n我的思路：' + idea },
      ],
    }),
  });
  if (!res.ok) throw new Error('本地 API ' + res.status);
  const data = await res.json();
  if (!data.choices || !data.choices[0]) throw new Error('响应缺少 choices: ' + JSON.stringify(data).slice(0, 200));
  return data.choices[0].message.content;
}


// 3候选模式：要求纯文本（禁 markdown），非中文附中文译文，JSON 数组返回
const CANDIDATE_SYS = (style, uiLang) => [
  style || '你是社交媒体回复助手。',
  '针对用户给的帖子，写 3 条不同角度的回复候选。',
  '硬性要求：',
  '1. 每条像真人随手发的回复，口语自然；禁止标题、编号、markdown 符号（**、#、>、- 列表等）。',
  '2. 回复语言必须与帖子原文语言一致：日语帖用日语回，英语帖用英语回，中文帖用中文回。帖子带翻译时以原文语言为准。',
  uiLang === 'en'
    ? '3. If the reply text is not in English, the zh field MUST contain an English translation; if the reply is already English leave zh empty. The zh field is always English regardless of the post language.'
    : '3. 如果回复不是中文，zh 字段必须给出中文译文；中文回复 zh 留空字符串。无论帖子是什么语言，zh 字段一律用中文。',
  uiLang === 'en'
    ? '4. reason MUST be one sentence in English explaining the angle. Always English, never the post language.'
    : '4. reason 必须用一句中文说明这条的角度/为什么这样回。无论帖子是什么语言（日语/韩语/英语等），reason 一律用中文，不受帖子语言影响。',
  '只输出 JSON 数组，格式：[{"text":"回复正文","reason":"选择理由","zh":"中文译文或空串"}]，恰好 3 个元素，不要输出其他内容。',
].join('\n');

export function parseCandidates(raw) {
  const str = String(raw);
  // 依次尝试：原文数组 → 修复后数组 → 对象包裹 → 截断抢救
  const attempts = [];
  const arrMatch = str.match(/\[[\s\S]*\]/);
  if (arrMatch) attempts.push(arrMatch[0], repairJson(arrMatch[0]));
  const objMatch = str.match(/\{[\s\S]*\}/);
  if (objMatch) attempts.push(objMatch[0], repairJson(objMatch[0]));
  for (const text of attempts) {
    try {
      const v = JSON.parse(text);
      const arr = Array.isArray(v) ? v : (Array.isArray(v.candidates) ? v.candidates : null);
      if (arr && arr.length) return normalizeCandidates(arr);
    } catch { /* next attempt */ }
  }
  // 截断抢救：逐个抠出完整的 {...} 对象
  const objs = [];
  const re = /\{[^{}]*\}/g;
  let m;
  while ((m = re.exec(str)) !== null) {
    try {
      const o = JSON.parse(repairJson(m[0]));
      if (o && typeof o.text === 'string' && o.text.trim()) objs.push(o);
    } catch { /* skip broken fragment */ }
  }
  if (objs.length) return normalizeCandidates(objs);
  throw new Error('候选解析失败：响应不是有效 JSON。原文片段: ' + str.slice(0, 200));
}

// 常见 LLM JSON 损伤修复：字符串内裸换行/制表符、尾逗号
function repairJson(text) {
  let out = '';
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === '\\') { out += ch + (text[i + 1] || ''); i++; continue; }
      if (ch === '"') {
        // 字符串内未转义的英文引号：后面不是结构字符（,:}] 或结尾）就视为正文引号，转义保留
        const next = text.slice(i + 1).match(/[^\s]/);
        if (next && !',:}]'.includes(next[0])) { out += '\\"'; continue; }
        inStr = false; out += ch; continue;
      }
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { continue; }
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
    } else {
      if (ch === '"') inStr = true;
      out += ch;
    }
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function normalizeCandidates(arr) {
  const ok = arr.filter(c => c && typeof c.text === 'string' && c.text.trim());
  if (!ok.length) throw new Error('候选解析失败：缺少 text 字段');
  return ok.slice(0, 3).map(c => ({ text: c.text.trim(), reason: String(c.reason || ''), zh: String(c.zh || '') }));
}

export async function generateCandidates({ post, style, persona }, cfg, fetchImpl) {
  const f = fetchImpl || fetch;
  const url = cfg.baseUrl.replace(/\/+$/, '') + '/v1/chat/completions';
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiKey) headers.Authorization = 'Bearer ' + cfg.apiKey;
  const body = {
    model: cfg.model,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: CANDIDATE_SYS(style, cfg.uiLang === 'en' ? 'en' : 'zh') + (persona ? '\n\n回复者的人设（贴合此身份说话）：' + persona : '') },
      { role: 'user', content: post },
    ],
  };
  const once = async () => {
    const res = await f(url, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('本地 API ' + res.status);
    const data = await res.json();
    if (!data.choices || !data.choices[0]) throw new Error('响应缺少 choices: ' + JSON.stringify(data).slice(0, 200));
    return parseCandidates(data.choices[0].message.content);
  };
  try {
    return await once();
  } catch (e) {
    if (!/候选解析失败/.test(e.message)) throw e;
    return await once(); // 格式损坏重试一次
  }
}
