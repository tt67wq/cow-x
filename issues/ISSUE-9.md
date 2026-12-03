# ISSUE-9 options 校验报错未 i18n

- 来源：S-3-review c372315（pi1）
- 现象：options.js alert(result.error) 直显 lib/config.js 硬编码中文；英文 locale 用户见中文弹窗。
- 修法：语言包加 errInvalidBaseUrl；options.js 失败分支改 getMessage（buildSavePayload 当前唯一失败原因）。lib/ 纯函数不动。
- 状态：closed（复评 approve 73806df）
