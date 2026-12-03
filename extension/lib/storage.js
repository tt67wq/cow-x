// T-10: 统一 storage 区域/键名（ISSUE-6 — storage 区域不匹配）
import { normalizeConfig } from './config.js';

export const STORAGE_AREA = 'local';
export const CONFIG_KEYS = ['baseUrl', 'model', 'apiKey', 'personas', 'persona', 'uiLang']; // persona 旧键保留读取用于迁移

/**
 * 读配置（平铺键，normalizeConfig 兜底）
 * @param {{ storage: { local: { get(keys:string[]): Promise<object> } } }} chromeImpl
 * @returns {Promise<{ baseUrl: string, model: string, apiKey: string, styles: string[] }>}
 */
export async function readConfig(chromeImpl) {
  const raw = await chromeImpl.storage.local.get(CONFIG_KEYS);
  return normalizeConfig(raw);
}

/**
 * 写配置（平铺键）
 * @param {{ storage: { local: { set(obj:object): Promise<void> } } }} chromeImpl
 * @param {object} obj
 */
export async function writeConfig(chromeImpl, obj) {
  await chromeImpl.storage.local.set(obj);
}
