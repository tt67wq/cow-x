# Privacy Policy

Effective date: 2026-12-03

cow-x is a fully local Chrome extension for drafting replies to X (Twitter) posts. This policy explains exactly what it does with your data.

## What we collect

Nothing. No telemetry, no analytics, no remote logging, no account system — we do not collect any personal data. The extension reads the text of the post you are currently viewing on x.com solely to generate reply drafts locally.

## Where your data goes

Post text is sent **only** to the local API address you configure yourself (127.0.0.1 or localhost). There are no remote servers, and nothing is shared with any third party.

## Clipboard

The extension writes to your clipboard only when you click a candidate card to copy it. It never reads your clipboard.

## Storage

Your configuration and persona are stored in `chrome.storage.local` on your own machine. They never leave it.

## Why each permission is needed

- `activeTab` + `scripting`: read the current post on x.com and fill the reply box when you choose a candidate.
- `storage`: save your configuration and persona locally.
- `sidePanel`: show the candidate panel next to the page.
- `host_permissions`: `https://x.com/*` (and `https://twitter.com/*`) to read posts; `http://127.0.0.1/*` and `http://localhost/*` to call the local API you configured.

## Contact

Questions or concerns: https://github.com/tt67wq/cow-x/issues
