# T-8-review: 主帖定位修复评审

**评审对象**: d930b01 — extension/inject/read-post.js tabindex=-1 定位 + 含回复 fixture
**实现者**: cow-x-pi3
**评审者**: cow-x-pi1
**评审时间**: 2026-12-03

---

## 结论：修改方向正确，但存在关键实现缺陷

核心思路（按 tabindex="-1" 定位主帖，回复/其它 tweet 无此属性）是合理的启发式。但在浏览器 DOM API 上**无法工作**——代码使用了 `t.attrs` 而非 `t.getAttribute('tabindex')`，真实页面中该表达式永远为 `undefined`，修复静默降级为旧行为（取最后一条 tweet），与不改等效。

---

## 逐项分析

### 1. tabindex=-1 启发式的可靠性

- **X 详情页确实给主帖 article 设 tabindex="-1"**（聚焦锚点，无障碍规范）。回复帖没有该属性。方向 OK。
- **降级路径**：`|| allTweets[allTweets.length - 1]` 保留旧行为作为 fallback。合理性可接受——找不到 tabindex 的页面（时间线、搜索页）退回原逻辑虽仍有 ISSUE-4 的误抓风险，但在该场景下"主帖"概念本身模糊，不算新问题。
- **风险**：tabindex 可能被 X 未来改版移除（如用 CSS :focus-visible 替代），届时所有场景退化为旧逻辑。需加注释标注此为快捷启发式。

### 2. 🔴 关键缺陷：`t.attrs` 在真实 DOM 不存在

```js
const mainTweet = allTweets.find(t => t.attrs && t.attrs.tabindex === '-1')
```

- 真实浏览器 DOM 元素上 `.attrs` 属性永远为 `undefined`（标准 API 是 `.getAttribute()` 或 `.attributes` NamedNodeMap）。
- `t.attrs && t.attrs.tabindex === '-1'` → `undefined && ...` → `undefined`（falsy），`.find()` 永远找不到主帖。
- 结果：**修复在真实 Chrome 扩展中完全无效**，总是走 fallback `allTweets[allTweets.length - 1]`，和没修一样。

**正确写法**：`t.getAttribute('tabindex') === '-1'`

**为什么测试没抓到**：tests 用 dom-stub 的 Node 类，该类定义了 `.attrs` 属性。测试在 mock 环境通过不代表真实浏览器通过。

→ 提 ISSUE-8

### 3. 上下文（context）提取逻辑

```js
const mainIndex = allTweets.indexOf(mainTweet);
for (let i = 0; i < mainIndex; i++) { ... }
```

逻辑正确。修复前用 `allTweets.length - 1`，修复后取主帖之前——当 fallback 到 `allTweets[length-1]` 时 `mainIndex === length-1`，行为一致。`indexOf` 在真实 DOM 及 dom-stub 均可工作。

### 4. 时间线场景

- 时间线无"主帖"概念，每条 tweet 平等。tabindex="-1" 不存在 → fallback 取最后一条——可能是推荐帖/广告。
- **非本次修复引入的新问题**（旧代码一样有此问题）。不属于 T-8 范围，但 ISSUE-4 的根因描述已包含此场景，需在后续迭代中处理。

### 5. fixture 真实性

`tests/fixtures/post-with-replies.html`:
- 上文 1 + 主帖（tabindex="-1"）+ 回复 2 → 结构合理，覆盖了 ISSUE-4 核心场景。
- **缺失**：主帖不带 tabindex 的降级场景（应断言的 fallback 行为）。
- **可改进**：回复区的嵌套结构（X 真实 DOM 中回复可能在子容器内）未建模，但 dom-stub 不支持层级间遍历，当前够用。

### 6. dom-stub.js 改动

- 新增 tag[attr="val"] 组合选择器支持。该能力在提取逻辑本身未被使用（代码用 find + callback 而非 combo selector），仅提升 stub 通用性。
- 把 #id 检查移到组合选择器之后：无副作用，#id 语义不变。
- **风险**：组合选择器逻辑未单独测试，边界情况靠现有测试间接覆盖。

### 7. 测试覆盖缺口

| 场景 | 覆盖？ |
|---|---|
| 含回复 + 主帖有 tabindex | ✅ post-with-replies.html |
| 无任何 tweet | ✅ 空 DOM 测试 |
| 无 article 包裹 | ✅ mock 测试 |
| 主帖无 tabindex（降级） | ❌ 未测 |
| 所有 tweet 都有 tabindex（取第一个？） | ❌ 未定义，fallback 取最后 |
| 时间线场景 | ❌ ISSUE-4 遗留 |

---

## 建议

1. **立即修复 ISSUE-8**：`t.attrs.tabindex` → `t.getAttribute('tabindex')`，一行改完。
2. **补一个降级测试**：fixture 中移除 tabindex，断言取最后一条 tweet（至少不崩溃），防止未来 DOM API 改动引入回退。
3. **代码注释标注快捷假设**：标注 X 详情页主帖有 tabindex="-1" 的假设及 fallback 条件。
