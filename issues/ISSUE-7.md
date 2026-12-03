# ISSUE-7: generate.js 缺少边际错误分支处理

- 来源: T-3-review（cow-x-pi2）
- 影响文件: extension/lib/generate.js（8313e0a + b77b600）
- status: open

## 现象

现有错误处理覆盖了两种场景（非 2xx 响应、缺 choices），以下边际场景未处理：

1. **fetch 网络异常**：`f(url, opts)` reject 时（断网、DNS 失败），异常原样传播，调用方只看到原始 TypeError/FetchError，无法区分网络错误与 bug。
2. **响应 JSON 畸形**：`res.json()` 可能抛 SyntaxError，未包装为可读错误。
3. **choices[0].message 缺失**：虽检查了 `choices[0]` 存在，但若 `choices[0].message` 为 undefined/null，`data.choices[0].message.content` 抛 TypeError。
4. **cfg.baseUrl 缺失**：`cfg.baseUrl.replace(...)` 抛 TypeError，无前置校验和友好报错。

## 建议

在 generate 函数内加 try/catch 包装 fetch 调用链路，或在前置对 cfg.baseUrl 做断言/默认值。优先级低——正常使用中 baseUrl 由 options 页校验后提供，网络异常由调用方 UI 兜底。
- 备注: 两次撞号：原 ISSUE-5→6，又被 T-5-review 的 storage bug 占 6，终编 7。评审结论 approve（边际缺口不阻塞），本单优先级低。
