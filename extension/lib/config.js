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
    personas: Array.isArray(raw.personas)
      ? raw.personas.filter(p => p && p.name && p.text).map(p => ({ name: String(p.name), text: String(p.text) }))
      : (typeof raw.persona === 'string' && raw.persona.trim() ? [{ name: '默认', text: raw.persona }] : []),
  };
}

/** @param {string} url @returns {boolean} 只放行 127.0.0.1 或 localhost 的 http(s) 地址 */
export function validateBaseUrl(url) {
  try {
    const u = new URL(url);
    return (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
      && (u.protocol === 'http:' || u.protocol === 'https:');
  } catch {
    return false;
  }
}

/** @param {object} raw @returns {{ ok: true, payload: object } | { ok: false, error: string }} */
export function buildSavePayload(raw) {
  const baseUrl = raw.baseUrl || '';
  if (!validateBaseUrl(baseUrl)) {
    return { ok: false, error: '只允许本机地址 (127.0.0.1 或 localhost)' };
  }
  const cfg = normalizeConfig(raw);
  return { ok: true, payload: { baseUrl: cfg.baseUrl, model: cfg.model, apiKey: cfg.apiKey, personas: cfg.personas } };
}