# Chrome Web Store 上架 TODO

代码侧已就绪（v1.0.0：图标 / PRIVACY.md / en+zh i18n / 云 API 支持，103 tests 绿）。以下是剩余事项。

## 需要你本人操作（账号/付费）

- [ ] **注册开发者账号**：https://chrome.google.com/webstore/devconsole ，Google 账号 + $5 一次性注册费（信用卡）
- [ ] **商店截图 1–5 张**（1280x800 或 640x400）：建议拍「帖子页 → 面板三候选卡片 → 点击复制」流程；设置页人设卡片可作第二张
- [ ] **提交审核**：上传 zip、填表、发布（首次审核通常几天到几周）

## 打包与填表（我可以代做/协助）

- [ ] **打 zip 包**：进入 `extension/` 目录打包内容，zip 根必须直接是 manifest.json（不含外层文件夹）
- [ ] **商店描述文案**：英文为主，第一句写明「需要用户自备 OpenAI 兼容 API（本地 Ollama 或云端）」——这是最大被拒风险点（审核员没有可用 API 时功能不可用）
- [ ] **审核备注（Review notes）**：给审核员可复现的测试步骤，例如：安装 Ollama → `ollama pull qwen2.5:7b` → Base URL 填 `http://127.0.0.1:11434` → 打开任意 x.com 帖子 → 点生成；或提供一个临时云 API key 供审核（注意额度与泄露风险，审核后可吊销）
- [ ] **隐私表单**：按 PRIVACY.md 口径填——不收集数据；帖子文本/人设仅发往用户自配 API；剪贴板仅在点击卡片时写入；权限用途逐条说明（activeTab/scripting 读帖、storage 存配置、sidePanel 面板、https://*/* 调用用户自配 API）
- [ ] **隐私政策 URL**：https://github.com/tt67wq/cow-x/blob/main/PRIVACY.md
- [ ] **宽权限说明**：`https://*/*` 需在表单里解释「用户可配置任意 OpenAI 兼容端点」；若审核质疑，备选方案是改为 optional_host_permissions 运行时申请

## 可选加分项（非阻塞）

- [ ] 宣传图块 440x280（非必填，影响商店展示位）
- [ ] PRIVACY.md 补联系邮箱（部分审核要求）
- [ ] 16px 图标简化版（当前细节在小尺寸糊化，评审留过备注）
- [ ] 连接失败引导页：API 不通时给出配置指引而非裸报错（降低审核被拒概率）
- [ ] README 补多语言截图/GIF 演示

## 已知风险

- **审核员环境无 API** → 功能全不可用 → 被拒「无法验证功能」。对策：描述第一句声明依赖 + 审核备注给完整测试步骤（或临时 key）。
- ego-lite 等魔改浏览器的兼容分支（popup fallback、no-testid、getMessage 空串兜底）不影响 stock Chrome 审核。
