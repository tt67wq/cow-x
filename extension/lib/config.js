// T-4: config 存取 — 纯函数 normalizeConfig + validateBaseUrl
// T-7: + buildSavePayload (ISSUE-3)

const DEFAULTS = {
  baseUrl: 'http://127.0.0.1:3425',
  model: 'dewu/qwen4-max',
};

/** @param {object} [raw] @returns {{ baseUrl: string, model: string, apiKey: string, styles: string[] }} */
export function normalizeConfig(raw = {}) {
  return {
    baseUrl: (raw.baseUrl || DEFAULTS.baseUrl).replace(/\/+$/, ''),
    model: raw.model || DEFAULTS.model,
    apiKey: raw.apiKey || 'magpie',
    uiLang: raw.uiLang === 'en' ? 'en' : 'zh',
    personas: Array.isArray(raw.personas)
      ? raw.personas.filter(p => p && p.name && p.text).map(p => ({ name: String(p.name), text: String(p.text) }))
      : (typeof raw.persona === 'string' && raw.persona.trim() ? [{ name: '默认', text: raw.persona }] : []),
  };
}

/** @param {string} url @returns {boolean} https 任意主机；http 仅本机（防明文传 key） */
export function validateBaseUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:') return true; // 云 API 放行
    return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost');
  } catch {
    return false;
  }
}

/** @param {object} raw @returns {{ ok: true, payload: object } | { ok: false, error: string }} */
export function buildSavePayload(raw) {
  const baseUrl = raw.baseUrl || '';
  if (!validateBaseUrl(baseUrl)) {
    return { ok: false, error: '地址无效：https 任意地址可用，http 仅限本机 (127.0.0.1 或 localhost)' };
  }
  const cfg = normalizeConfig(raw);
  return { ok: true, payload: { baseUrl: cfg.baseUrl, model: cfg.model, apiKey: cfg.apiKey, personas: cfg.personas, uiLang: cfg.uiLang } };
}
// 远程 https 端点需要运行时授权（optional_host_permissions）；本机 http 已在 host_permissions
export function permissionPatternFor(baseUrl) {
  const u = new URL(baseUrl);
  if (u.protocol !== 'https:') return null;
  return `https://${u.hostname}/*`;
}
