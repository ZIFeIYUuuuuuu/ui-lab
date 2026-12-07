# 只在有语境时调整字距

全大写英文和中文正文用了同一个 letter-spacing，结果一个显得拥挤，一个像整行字被拉散。

## 迁移前先弄清它解决什么

只有文本角色有明确需要时调整字距。少量大写可以专门处理，连续正文应保护字形和词边。考虑中文、拉丁字母及会受字距影响的合字。

## 适用边界

不要把字距直接套给中日韩文字或其他脚本。

## 在样例中找这条线索

选择缩写、中文与英文正文，比较各语境的实际字距。

- [`principle/book-letter-spacing/recommended`](examples/recommended/index.html)。选择缩写、中文与英文正文，比较各语境的实际字距。
- [`principle/book-letter-spacing/avoid`](examples/avoid/index.html)。整段正文也使用标题级宽字距。
- [`principle/book-letter-spacing/comparison`](examples/comparison/index.html)。选择缩写、中文与英文正文，比较各语境的实际字距。 对照观察：整段正文也使用标题级宽字距。

## 迁移后的复验

对大写、标题和正文分别验证字距，保留原语言合字。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-letter-spacing/results.json)

## 来源

- Adam Wathan & Steve Schoger · 有效使用字母间距 · 印刷页 115 · local-book:refactoring-ui-book#page=128
- Adam Wathan & Steve Schoger · 有效使用字母间距 · 印刷页 117 · local-book:refactoring-ui-book#page=130

[原始记录与字段证据](references/sources.json)
