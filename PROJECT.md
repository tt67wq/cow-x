# cow-x

纯本地 Chrome MV3 插件：X 页面读取 + 本地 OpenAI 兼容 API 生成回复草稿。

## 测试

```bash
npm test
# 等价于: node --test tests/
```

## 代码规范

- 纯 JS（ESM）+ HTML，零 npm 依赖，零构建步骤
- extension/lib/ 下模块写成纯函数，不引用 chrome.*，便于 node 直测
- 测试用 node:test + node:assert
- 目录：extension/（manifest.json、background.js、panel.html/js、options.html/js、inject/、lib/）、tests/、issues/
