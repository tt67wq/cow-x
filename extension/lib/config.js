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
    styles: Array.isArray(raw.styles) ? raw.styles.map(x =>
      typeof x === 'string' ? { name: x, prompt: x } : (x && x.name && x.prompt ? { name: String(x.name), prompt: String(x.prompt) } : null)
    ).filter(Boolean) : [],
    persona: typeof raw.persona === 'string' ? raw.persona : '',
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
  return { ok: true, payload: { baseUrl: cfg.baseUrl, model: cfg.model, apiKey: cfg.apiKey, persona: cfg.persona, styles: cfg.styles } };
}