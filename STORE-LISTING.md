# Chrome Web Store 提交材料（复制粘贴用）

## 上传包

`dist/cow-x-1.0.0.zip`（manifest.json 在 zip 根，28KB）

## 名称

cow-x — X Reply Drafts

## 简短说明（132 字符内）

Draft 3 reply candidates for any X post with your own AI API (local Ollama or any https provider). You always hit Send yourself.

## 详细说明（英文）

IMPORTANT: cow-x requires an OpenAI-compatible API that YOU provide — either a local server (Ollama, LM Studio) or any https cloud API (OpenAI, DeepSeek, Moonshot, etc.). Without a configured API the extension cannot generate replies. See review notes for setup steps.

cow-x reads the X post you are viewing and generates 3 reply candidates from different angles (empathy + question, riffing on the topic, self-deprecating relatability). Click a card to copy its text; paste and send it yourself — the extension never posts for you.

Features:
- 3 distinct reply angles per generation, each with a one-line reason
- Replies follow the post's original language (Japanese post → Japanese reply), with Chinese translation shown for non-Chinese candidates
- Multiple named personas: each carries its own identity, tone and strategy; switch in the dropdown
- Works with stock Chrome (side panel) and other Chromium browsers (popup fallback)
- Your data goes only to the API address you configure. No developer servers, no telemetry, no account.

Setup: install → right-click icon → Options → fill Base URL (without /v1), model, API key → open any x.com post → click the icon → Generate.

（把 self-deprecating relatability 改成 self-deprecating relatability —— 上面那段粘贴前替换）

## 类别

Productivity（或 Social & Communication）

## 语言

English（默认）+ Chinese (Simplified)

## 隐私表单口径

- 数据收集：全部选 No（不收集任何用户数据）
- 三项认证勾选：不出售数据 / 不用于与核心功能无关的目的 / 不用于信用评估
- 权限用途逐条：
  - activeTab + scripting: read the text of the X post the user is currently viewing, only when the user clicks Generate
  - storage: save the user's API configuration and personas locally
  - sidePanel: show the candidate cards UI
  - host_permissions https://x.com/*: read posts on X
  - host_permissions https://*/* + http loopback: call the OpenAI-compatible API endpoint the user configures themselves (any https provider or local server); no other destination exists
- 隐私政策 URL：https://github.com/tt67wq/cow-x/blob/main/PRIVACY.md

## 审核备注（Review notes，给审核员）

This extension requires a user-provided OpenAI-compatible API. To test:

Option A (local, free):
1. Install Ollama from https://ollama.com
2. Run: ollama pull qwen2.5:7b
3. In extension Options set Base URL = http://127.0.0.1:11434, Model = qwen2.5:7b, API Key = anything
4. Open any post on https://x.com, click the cow-x icon, click Generate 3 candidates
5. Click a card to copy the reply text

Option B (cloud): set Base URL to any OpenAI-compatible https endpoint with a valid key (e.g. https://api.openai.com, model gpt-4o-mini).

The extension never posts automatically; clipboard write happens only on card click.

## 截图清单（1280x800，需要你在浏览器里截）

1. X 帖子页 + 侧边栏三候选卡片（主图）
2. 点击卡片后绿色已复制状态
3. 设置页：API 配置 + 人设卡片编辑器
4. （可选）日语帖生成日语候选+中文译文
