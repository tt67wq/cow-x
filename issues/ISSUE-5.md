# ISSUE-5: T-5 总装内联复制注入逻辑，与 inject/ 模块分叉

- status: open
- source: T-5 收集时 conductor 发现（merge dbf519d）
- 现象：background.js 的 injectReadPost 内联复制了 read-post.js 旧版逻辑（含「最后一条 tweet」启发式），未复用 extension/inject/ 模块；fill-reply 同理待查。
- 影响：T-8 修 ISSUE-4 只改 inject/read-post.js，实际执行路径（background 内联副本）不会受益；一文件一写者被破坏，后续维护双份逻辑必分叉。
- 根因：executeScript func 序列化不能带 import，worker 选择内联而非 files 注入。
- 建议：background 改用 chrome.scripting.executeScript({files: ['inject/read-post.js']}) 或注入后调 window 级导出；T-8 完成后做 T-9 去重，验收=background 无内联 extractPost/planFill 副本且全套测试绿。
