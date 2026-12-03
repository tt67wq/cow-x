# cow-x

A Chrome extension that helps you reply on X (Twitter). It reads the post you are viewing, asks an OpenAI-compatible API **you configure** (a local server like Ollama, or any https cloud API) for 3 reply candidates from different angles, and copies the one you pick to your clipboard. Non-Chinese candidates come with a Chinese translation. **You always hit Send yourself — the extension never posts.**

## Features

- **Your data, your endpoint** — no developer backend, no account, no telemetry. Post text goes only to the API address you configure: any `https` endpoint, or `http` on `127.0.0.1` / `localhost` (plain-http remote is rejected to protect your API key).
- **3 candidates per click**, each with a one-line reason explaining its angle. Click a card to copy its text.
- **Language follows the post**: Japanese post → Japanese replies, English post → English replies, etc. Works even when X shows a machine translation (the original `lang` attribute is passed to the model).
- **Chinese translation** attached below any non-Chinese candidate, so you know what you are about to paste.
- **Multiple personas**: manage named personas in the settings (each with its own identity, tone and reply strategy) and switch between them in the panel dropdown. A built-in default persona works out of the box. Strategy is prompt-driven — edit text, no code changes needed.
- **Browser compatibility**: side panel on stock Chrome (114+); toolbar popup fallback on Chromium forks that strip the sidePanel API. DOM extraction falls back to `article` / `role=textbox` selectors on browsers that strip `data-testid` attributes.

## Requirements

- Chrome 114+ or a Chromium-based browser with extension support
- Node.js 18+ (only for running the test suite; the extension itself has no build step)
- An OpenAI-compatible chat completions API — either:
  - **Local**: [Ollama](https://ollama.com) (`http://127.0.0.1:11434`), [LM Studio](https://lmstudio.ai) (`http://127.0.0.1:1234`), or any local gateway exposing `/v1/chat/completions`
  - **Cloud (https)**: OpenAI, Moonshot, DeepSeek, Aliyun DashScope compatible-mode, or any provider exposing `/v1/chat/completions`

## Install

```bash
git clone https://github.com/tt67wq/cow-x.git
```

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` directory.
3. Pin the cow-x icon to the toolbar.

No build step, no dependencies — plain MV3 JavaScript.

## Configure

Right-click the extension icon → **Options** (or open the extension details page → Extension options).

| Field | Description |
|---|---|
| Base URL | API address **without** `/v1` — the extension appends `/v1/chat/completions` itself. Any `https` address works; `http` is accepted only on `127.0.0.1` / `localhost`. |
| Model | Model name exactly as your server reports it (e.g. `qwen2.5:7b` for Ollama — check `ollama list`). |
| API Key | Sent as `Bearer <key>` to the configured address only. If your local server does not check auth, any placeholder works. |
| Personas | One card per persona: name + free-form text (identity, tone, reply strategy). The selected persona is injected into the system prompt. With no personas configured, a built-in default strategy is used. |
| Display language | Language for the reason line and translation on candidate cards: 中文 (default) or English. Reply text itself always follows the post language. |

Examples:

| Server | Base URL | Model |
|---|---|---|
| Ollama (local) | `http://127.0.0.1:11434` | `qwen2.5:7b` (or whatever you pulled) |
| LM Studio (local) | `http://127.0.0.1:1234` | the model ID loaded in LM Studio |
| OpenAI | `https://api.openai.com` | `gpt-4o-mini` etc. |
| DeepSeek | `https://api.deepseek.com` | `deepseek-chat` |
| Moonshot | `https://api.moonshot.cn` | `moonshot-v1-8k` etc. |
| DashScope | `https://dashscope.aliyuncs.com/compatible-mode` | `qwen-plus` etc. |

Verify your server before saving:

```bash
curl http://127.0.0.1:11434/v1/models
```

### Personas

Each persona card carries a name and its full prompt text — identity, tone and strategy together. Add as many as you like (e.g. one per community you engage with) and switch in the panel dropdown. Example persona text (Chinese):

```text
我是塔罗/玄学同好，说话温和，带点自嘲。
三条候选角度错开：第1条共情+一个具体的小问题；
第2条顺着帖子的梗接一句自己的解读；第3条轻微自嘲制造共鸣。
每条一两句，禁止纯附和（"说得好"这类），禁止说教。
```

Any language works. Changes take effect on the next generation — no reload needed.

## Use

1. Open a post on `x.com` (the post detail page works best).
2. Click the cow-x toolbar icon. A side panel opens on stock Chrome; a popup opens on other Chromium browsers.
3. Pick a persona in the dropdown (or keep the first one), then click **Generate 3 candidates**.
4. Three cards appear: reply text, Chinese translation (if the reply is not Chinese), and a one-line reason.
5. **Click a card** — its text is copied to your clipboard (text only, without reason/translation).
6. Paste into the X reply box and **send it yourself**.

Notes:

- On browsers using the popup fallback, the popup closes when it loses focus. Copy first, then click over to the page.
- After changing extension code or permissions, reload the extension on `chrome://extensions` **and** refresh the X tab.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Clicking the icon does nothing | Reload the extension; check for an Errors button on its card. On Chrome < 114 use the popup fallback build behavior automatically. |
| `无法读取帖子` (cannot read post) | The error includes a diagnostic dump of the page structure. Refresh the X tab after reloading the extension; if it persists, file an issue with the dump. |
| Generation fails with `本地 API <status>` | The API is unreachable, the key is wrong, or the model name is wrong. Check `curl <base>/v1/models` (local) or your provider dashboard (cloud). |
| Replies come back in the wrong language | Make sure the post page is fully loaded; the extension reads the post's `lang` attribute to detect the original language. |
| Old config overrides new defaults | Saved values win over defaults. Update the three fields in Options and save. |

## Privacy

Full policy: [PRIVACY.md](PRIVACY.md).

- Post text and persona are sent **only** to the API address you configure. The developer operates no servers; if you configure a cloud API, that provider privacy policy applies.
- No analytics, no remote logging, no account system.
- Clipboard write happens only when you click a candidate card.

## Development

```bash
npm test    # node --test tests/ — 103 tests, no external dependencies
```

Layout:

```text
extension/
  background.js        # service worker: message routing, script injection
  inject/read-post.js  # classic-script page extractor (with no-testid fallback)
  inject/fill-reply.js # reply-box helpers
  lib/generate.js      # API client + robust candidate JSON parsing
  lib/config.js        # defaults, URL validation (https anywhere / http loopback), save payload
  lib/storage.js       # chrome.storage.local wrapper
  panel.html/js        # candidate cards UI
  options.html/js      # settings: API config + persona cards editor
tests/                 # node:test suites + DOM stub + HTML fixtures
```

Injection files are deliberately **classic scripts** (no ESM `export`) because `chrome.scripting.executeScript` files-injection does not run modules; tests load them through a vm-based helper.

## License

MIT
