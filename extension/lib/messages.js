// T-5: 消息构造/校验纯函数

/**
 * 构造 generate 消息（panel → background）
 * @param {{ style: string, idea: string }} p
 * @returns {{ type: 'generate', style: string, idea: string }}
 */
export function makeGenerateMsg({ style, idea, persona }) {
  return { type: 'generate', style: style || '', idea: idea || '', persona: persona || '' };
}

/**
 * 构造 fill 消息（panel → background）
 * @param {{ draft: string }} p
 * @returns {{ type: 'fill', draft: string }}
 */
export function makeFillMsg({ draft }) {
  return { type: 'fill', draft };
}

/**
 * 校验消息格式
 * @param {*} msg
 * @returns {boolean}
 */
export function validateMsg(msg) {
  if (!msg || typeof msg !== 'object') return false;
  if (msg.type === 'generate') {
    return typeof msg.style === 'string' && typeof msg.idea === 'string' && (msg.persona === undefined || typeof msg.persona === 'string');
  }
  if (msg.type === 'fill') {
    return typeof msg.draft === 'string';
  }
  return false;
}
