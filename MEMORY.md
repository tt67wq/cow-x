# MEMORY

- 2026-12-03 契约必须写明：只在当前 worktree 分支提交，禁止 checkout 其他分支或直提 main（来源 ISSUE-1，pi3 违规）。
- 2026-12-03 worker 自带测试不可作为验收依据，tester 用 conductor 契约红测试复验（来源 ISSUE-1）。
- 2026-12-03 issue 编号撞号：worker 与 conductor 并行开单撞了 ISSUE-5；开单前扫全部分支的 issues/ 不只 main（来源 ISSUE-6 改号）。
- 2026-12-03 issue 撞号二次发生：编号由 conductor 集中分配，worker 契约写明「开单前报 conductor 要号」或直接用任务号命名（ISSUE-T<tid>）。
