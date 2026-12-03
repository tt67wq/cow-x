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
const CANDIDATE_SYS = (style) => [
  style || '你是社交媒体回复助手。',
  '针对用户给的帖子，写 3 条不同角度的回复候选。',
  '硬性要求：',
  '1. 每条像真人随手发的回复，口语自然；禁止标题、编号、markdown 符号（**、#、>、- 列表等）。',
  '2. 回复语言必须与帖子原文语言一致：日语帖用日语回，英语帖用英语回，中文帖用中文回。帖子带翻译时以原文语言为准。',
  '3. 如果回复不是中文，zh 字段给出中文译文；中文回复 zh 留空字符串。',
  '4. reason 用一句中文说明这条的角度/为什么这样回。',
  '只输出 JSON 数组，格式：[{"text":"回复正文","reason":"选择理由","zh":"中文译文或空串"}]，恰好 3 个元素，不要输出其他内容。',
].join('\n');

export function parseCandidates(raw) {
  const m = String(raw).match(/\[[\s\S]*\]/);
  if (!m) throw new Error('候选解析失败：响应无 JSON 数组');
  let arr;
  try { arr = JSON.parse(m[0]); } catch { throw new Error('候选解析失败：JSON 损坏'); }
  if (!Array.isArray(arr) || !arr.length || arr.some(c => !c || typeof c.text !== 'string' || !c.text.trim()))
    throw new Error('候选解析失败：缺少 text 字段');
  return arr.slice(0, 3).map(c => ({ text: c.text.trim(), reason: String(c.reason || ''), zh: String(c.zh || '') }));
}

export async function generateCandidates({ post, style, persona }, cfg, fetchImpl) {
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
        { role: 'system', content: CANDIDATE_SYS(style) + (persona ? '\n\n回复者的人设（贴合此身份说话）：' + persona : '') },
        { role: 'user', content: post },
      ],
    }),
  });
  if (!res.ok) throw new Error('本地 API ' + res.status);
  const data = await res.json();
  if (!data.choices || !data.choices[0]) throw new Error('响应缺少 choices: ' + JSON.stringify(data).slice(0, 200));
  return parseCandidates(data.choices[0].message.content);
}
