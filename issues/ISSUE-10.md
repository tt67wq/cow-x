# ISSUE-10 fill-reply skip reason 未 i18n（存量）

- 来源：S-3-test 074c0e3（pi2），S-3 之前即存在。
- 现象：'textbox not found' / 'text already present' 经 background 透传，zh_CN 界面显示英文。
- 修法：background handleFill 失败分支把已知 reason 映射到 i18n 键（errTextboxNotFound/errTextPresent），inject 纯函数不动。
- 状态：closed（S-5-rt approve 81b0424）
