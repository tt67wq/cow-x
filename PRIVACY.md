# Privacy Policy

Effective date: 2026-12-03

cow-x is a Chrome extension for drafting replies to X (Twitter) posts using an OpenAI-compatible API you configure yourself (a local server such as Ollama, or any https cloud API). This policy explains exactly what it does with your data.

## What we collect

Nothing. No telemetry, no analytics, no remote logging, no account system — we do not collect any personal data. The extension reads the text of the post you are currently viewing on x.com solely to generate reply drafts via the API endpoint you configured.

## Where your data goes

Post text and your persona are sent **only** to the API address you configure yourself: a local server (127.0.0.1 or localhost) or an https cloud API of your choice. The developer operates no servers; where your data goes is entirely determined by your configuration. If you configure a cloud API, that provider's privacy policy applies to the requests you send it.

## Clipboard

The extension writes to your clipboard only when you click a candidate card to copy it. It never reads your clipboard.

## Storage

Your configuration (including API key) and personas are stored in `chrome.storage.local` on your own machine. The API key is only sent to the API address you configured, as its Authorization header.

## Why each permission is needed

- `activeTab` + `scripting`: read the current post on x.com and fill the reply box when you choose a candidate.
- `storage`: save your configuration and persona locally.
- `sidePanel`: show the candidate panel next to the page.
- `host_permissions`: `https://x.com/*` (and `https://twitter.com/*`) to read posts; `http://127.0.0.1/*`, `http://localhost/*` and `https://*/*` to call the API you configured (local http or any https cloud API).

## Contact

Questions or concerns: https://github.com/tt67wq/cow-x/issues
