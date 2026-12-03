# ISSUE-6: background/panel 读 storage.sync 但 options 写 storage.local，配置不可达

- 来源: T-5-review（cow-x-pi2 评审 e76941a）
- 影响文件: extension/background.js、extension/panel.js、extension/options.js
- status: open

## 现象

options.js 保存配置到 `chrome.storage.local`：

```js
await chrome.storage.local.set({ baseUrl, model, apiKey });
```

但 background.js 和 panel.js 从 `chrome.storage.sync` 读取：

```js
const raw = (await chrome.storage.sync.get('config')).config || {};
```

两个问题叠加：
1. **区域不同**：`local` vs `sync`——不同 storage 区域，数据不互通
2. **键名不同**：options 存 `{baseUrl, model, apiKey}` 三个独立键，background 读 `'config'` 单键

结果：`chrome.storage.sync.get('config')` 始终返回 `{}`，`normalizeConfig({})` 只能产出默认值。

## 影响

- 用户在 options 页修改的 baseUrl/model/apiKey 完全不生效
- 生成请求永远打向 `http://127.0.0.1:11434`，用 `llama3` 模型
- API Key 永远为空

## 建议

统一为一种方式，推荐 `chrome.storage.local`（sync 有 100KB 配额限制，不适合存 styles 大数组）：

```js
// background.js & panel.js 改为：
const raw = await chrome.storage.local.get(['baseUrl', 'model', 'apiKey', 'styles']);
const cfg = normalizeConfig(raw);
```
- status: fixing → T-10（storage 区域统一）

- status: closed（T-10 320a302 修复，storage-keys 测试在 main 绿；待复评）
