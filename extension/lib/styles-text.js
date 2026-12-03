// 风格编辑文本 ↔ 对象数组：每行「名称 | 提示词」，提示词内可含 |（只按第一个分隔）

/** @param {string} text @returns {{name:string,prompt:string}[]} */
export function parseStyles(text) {
  const byName = new Map();
  for (const line of String(text || '').split('\n')) {
    const i = line.indexOf('|');
    if (i < 0) continue;
    const name = line.slice(0, i).trim();
    const prompt = line.slice(i + 1).trim();
    if (name && prompt) byName.set(name, { name, prompt }); // 重名取后者
  }
  return [...byName.values()];
}

/** @param {{name:string,prompt:string}[]} styles @returns {string} */
export function serializeStyles(styles) {
  return (styles || []).map(s => s.name + ' | ' + s.prompt).join('\n');
}
