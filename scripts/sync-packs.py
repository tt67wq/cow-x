#!/usr/bin/env python3
# _locales JSON → extension/lib/i18n-packs.js（改语言包后跑一次）
import json, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
packs = {}
for loc, key in [('en', 'en'), ('zh_CN', 'zh')]:
    m = json.load(open(f'extension/_locales/{loc}/messages.json'))
    packs[key] = {k: v['message'] for k, v in m.items()}
js = '// 由 _locales JSON 生成（scripts/sync-packs.py）；ego-lite getMessage 失效时的直读语言包\n'
js += 'export const PACKS = ' + json.dumps(packs, ensure_ascii=False, indent=2) + ';\n'
open('extension/lib/i18n-packs.js', 'w').write(js)
print('synced', len(packs['zh']), 'keys')
