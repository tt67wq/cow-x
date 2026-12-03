// 应用语言：uiLang 直读打包语言包，不依赖 chrome.i18n（ego-lite 返回空串）
import { PACKS } from './i18n-packs.js';

export function createT(lang) {
  const pack = lang === 'en' ? PACKS.en : PACKS.zh;
  return (key, fallback) => pack[key] ?? PACKS.en[key] ?? fallback ?? key;
}
