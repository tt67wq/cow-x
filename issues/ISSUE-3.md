# ISSUE-3: options.js 保存 baseUrl 未调用 validateBaseUrl，本机校验可绕过

- 来源: T-246-review 对 T-4（cdf485d）的评审
- 发现者: cow-x-pi3
- 影响文件: extension/options.js（submit handler）、extension/lib/config.js（validateBaseUrl 已有但未被引用）
- 现象: `chrome.storage.local.set({ baseUrl: fd.get('baseUrl'), ... })` 直接落盘，任何 URL（含远程地址）都能保存成功。
- 风险: 面板/generate 拿到未校验 baseUrl 后，会把 X 帖子内容+用户思路 POST 到任意远程服务器，破坏「纯本地」产品约束。
- 建议: submit handler 里先 `validateBaseUrl(baseUrl)`，false 时 alert 提示并 return，不写 storage；补一条 options 层或 lib 层回归断言。
- 备注: validateBaseUrl 实现本身正确（hostname 严格等值，localhost.evil.com / 127.0.0.1.evil.com 均被拒），问题只在没人调用它。

- status: fixing → T-7（cow-x-pi2，修后 pi3 复评）

- status: closed（T-7 40726c6 修复，options-validate 测试在 main 绿；待 pi3 复评）
