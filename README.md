# cow-x

本地运行的 X（Twitter）回复助手 Chrome 扩展：读取当前帖子，调用本机 OpenAI 兼容 API 生成 3 条不同角度的回复候选，点选即复制到剪贴板。非中文候选附中文译文。发送永远由你自己点。

## 特性

- 纯本地：无后端、无账号、无遥测；API 地址只允许 127.0.0.1 / localhost
- 3 条候选 + 一句选择理由，点卡片复制正文
- 非中文回复自动附中文译文
- 兼容剥离 data-testid 的 Chromium 分支浏览器（article/role=textbox 降级路径）
- 真 Chrome 走侧边栏，其他 Chromium 走弹窗

## 安装

1. 克隆本仓库
2. 打开 chrome://extensions，开启开发者模式
3. 「加载已解压的扩展程序」选择 extension/ 目录

## 配置

扩展设置页三个字段（默认指向本机 3425 端口的网关）：

| 字段 | 说明 |
|---|---|
| Base URL | 本机 OpenAI 兼容服务地址，不带 /v1（代码自动拼 /v1/chat/completions） |
| Model | 模型名 |
| API Key | 服务不校验就随便填 |

Ollama 示例：Base URL http://127.0.0.1:11434，Model 填 ollama list 里的名字。

## 使用

帖子页点扩展图标 → 生成 3 条候选 → 点一条（自动复制）→ 回复框粘贴 → 自己点发送。

## 测试

```bash
npm test   # node --test tests/，无外部依赖
```
