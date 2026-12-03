// 多人设：collectPersonas 供结构化 UI；parse/serialize 保留（旧文本格式兼容）：`=== 名称` 开一段，下面直到下一个 === 都是该人设全文（含策略/风格）

/** @param {string} text @returns {{name:string,text:string}[]} */
export function parsePersonas(text) {
  const out = [];
  let cur = null;
  for (const line of String(text || '').split('\n')) {
    const m = line.match(/^===\s*(.+?)\s*$/);
    if (m) {
      cur = { name: m[1], text: '' };
      out.push(cur);
    } else if (cur) {
      cur.text += (cur.text ? '\n' : '') + line;
    }
  }
  return out.map(p => ({ name: p.name, text: p.text.trim() })).filter(p => p.text);
}

/** @param {{name:string,text:string}[]} personas @returns {string} */
export function serializePersonas(personas) {
  return (personas || []).map(p => '=== ' + p.name + '\n' + p.text).join('\n\n');
}

// 内置默认人设（下拉选 Default 时使用；用户可在设置页建自定义人设覆盖打法）
export const DEFAULT_PERSONA = `说话温和，带点自嘲，偶尔用梗。\n\n回复策略（三条候选角度固定错开）：\n第1条【共情+提问】：先一句真诚共鸣，再带一个具体的小问题，给作者递话头。别问"怎么看"这种泛问题，问细节（比如牌阵位置、什么时候看的）。\n第2条【接梗/补充增量】：顺着帖子里的意象或梗接一句自己的解读，或补一个相关的具体经历，显得是同好而不是路人。\n第3条【自嘲式共鸣】：轻微自嘲，制造"这就是我"的效果，让人想点赞。\n\n硬性要求：\n- 每条一两句以内，像真人随手发的，口语自然。\n- 禁止纯附和（"说得好""赞同"这类零信息回复），禁止说教和抬杠。\n- 语气贴合帖子语言的社区习惯：日语帖要有轻ネタ感，英语帖随意直接，中文帖自然口语。\n- 目标是让作者愿意回我、路人愿意点赞，而不是显得正确。`;

/** 结构化编辑器收集：过滤空名/空文并 trim @param {{name:string,text:string}[]} rows */
export function collectPersonas(rows) {
  return (rows || [])
    .map(r => ({ name: String(r.name || '').trim(), text: String(r.text || '').trim() }))
    .filter(r => r.name && r.text);
}
