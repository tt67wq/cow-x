# S-3-test 报告 — commit 82ae761（i18n en + zh_CN）

测试者：cow-x-pi2（非作者）。复验时 HEAD 已含 main 合并（4012439）。

## 用例与结果

| 套件 | 用例数 | 通过 |
|---|---|---|
| tests/store-i18n.test.js（conductor 红测试复验） | 4 | 4 |
| tests/i18n-boundary.test.js（本次新增边界） | 5 | 5 |
| 全套 node --test tests/ | 79 | 79（0 fail） |

新增边界覆盖：两语言包 25 键 message 非空且为 string、en 无中文；HTML data-i18n / data-i18n-placeholder 全引用键存在；JS getMessage 字面量（含 lib/inject 扫描）全存在；manifest __MSG__ 键存在；background.js 全部错误出口走 getMessage 且无硬编码 error/throw 字面量。

## 发现的问题（均为存量，非 S-3 引入，不阻塞）

1. **inject/fill-reply.js 的 skip reason 是硬编码英文**（'textbox not found' / 'text already present'），经 background `result?.reason ||` 透传后用户可见；zh_CN 界面下这两条错误仍显示英文。S-3 之前即如此（git show 82ae761^ 对照确认），S-3 已把兜底串 '填入失败' 本地化。建议 conductor 视情况开单补两个键。
2. **background.js 提示词标记 `[帖子原文语言标记: …]` 为中文硬编码**——发给本地模型而非 UI，不算用户可见串，属提示词设计；仅记录，不建议开单。

## 结论

S-3 实现与红测试、边界测试全部相符，无新引入 bug；验收通过。
