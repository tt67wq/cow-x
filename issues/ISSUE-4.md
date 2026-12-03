# ISSUE-4: extractPost「最后一条 tweet 是主帖」启发式在真实 X 页面不成立

- 来源: T-1-review 对 594ca27 的评审
- 发现者: cow-x-pi3
- 影响文件: extension/inject/read-post.js
- 现象: `rootEl.querySelectorAll('[data-testid="tweet"]')` 取文档序最后一条当主帖。真实 X 详情页里，回复帖同样是 tweet 节点，且在主帖**之后**渲染——会误抓第一条回复的正文和作者；可见回复越多错得越远。时间线场景还会混入侧栏推荐帖。
- 现有测试为何没抓住: fixture（post.html）只建模了「上文×2 + 主帖」，没有回复区，与真实 DOM 结构不符。
- 建议: 主帖定位改为不受回复干扰的方式，如：取所有 tweet 中不嵌套在其他 tweet 回复容器内的最后一条，或按 cellInnerDiv 结构/URL 焦点定位；fixture 补一个「含回复」的样例并断言主帖仍正确。

- status: fixing → T-8（cow-x-pi3，T-1 实现者是 pi1，独立性 OK）

- status: closed（T-8 d930b01 修复，含回复 fixture 测试在 main 绿；执行路径去重见 ISSUE-5/T-9）
