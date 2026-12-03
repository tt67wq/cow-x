# ISSUE-2: generate.js user 消息未按契约包含「我的思路」标签

- 来源: T-0-test 契约测试 tests/generate-contract.test.js（拷自 .agents/tasks/T-3/red-test.js）
- 发现者: cow-x-pi3
- 影响文件: extension/lib/generate.js（T-3, 提交 b86fd74/8313e0a）
- 现象: 契约断言 `assert.match(body.messages[1].content, /我的思路/)`，实际值 `'p\n\ni'`，即实现为 `post + '\n\n' + idea` 原样拼接。
- 期望: user content 应带上「我的思路」类标签（如 `帖子内容\n\n我的思路：\n{idea}`），使拼装意图在 prompt 中显式呈现。
- 建议: 修 T-3 实现（main 分支），同步更新 tests/generate.test.js 的 messages 断言后回归。

- status: fixing → T-6（cow-x-pi2）

- status: closed（T-6 b77b600 修复，契约测试 generate-contract.test.js 在 main 绿）
