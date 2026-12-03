// T-4: config 存取 — 纯函数 normalizeConfig + validateBaseUrl

const DEFAULTS = {
  baseUrl: 'http://127.0.0.1:11434',
  model: 'llama3',
};

/** @param {object} [raw] @returns {{ baseUrl: string, model: string, apiKey: string, styles: string[] }} */
export function normalizeConfig(raw = {}) {
  return {
    baseUrl: (raw.baseUrl || DEFAULTS.baseUrl).replace(/\/+$/, ''),
    model: raw.model || DEFAULTS.model,
    apiKey: raw.apiKey || '',
    styles: Array.isArray(raw.styles) ? raw.styles : [],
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