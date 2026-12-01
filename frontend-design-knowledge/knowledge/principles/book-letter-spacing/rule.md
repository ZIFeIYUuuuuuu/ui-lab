# 只在有语境时调整字距

较宽正文型字体可谨慎用于紧凑大标题；拉丁全大写可给略多字距。

## 适用情境与理由

拉丁标题与全大写标签

不同字形辨识方式需要不同间隔。

## 实现与取舍

**MUST**　较宽正文型字体可谨慎用于紧凑大标题；拉丁全大写可给略多字距。

**SHOULD**　英文全大写标签略加字距，正文维持自然间距，紧凑标题单独控制。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

全页面统一加大字距，使多行正文持续扩张。

不要把字距直接套给中日韩文字或其他脚本

## 操作与参数

本地工程示例：分别比较全大写标签、标题和正文。英文全大写标签略加字距，正文维持自然间距，紧凑标题单独控制。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 标签字距　0–.2，步长 .01，初值 0.09

## 可运行实例

- [principle/book-letter-spacing/recommended](examples/recommended/index.html)　英文全大写标签略加字距，正文维持自然间距，紧凑标题单独控制。
- [principle/book-letter-spacing/avoid](examples/avoid/index.html)　全页面统一加大字距，使多行正文持续扩张。
- [principle/book-letter-spacing/comparison](examples/comparison/index.html)　分别比较全大写标签、标题和正文

## 复验

1. 打开推荐案例，分别比较全大写标签、标题和正文。
2. 在反例上重复相同操作，检查是否出现以下现象：全页面统一加大字距，使多行正文持续扩张。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-letter-spacing/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 有效使用字母间距 · 印刷页 115 · local-book:refactoring-ui-book#page=128
- Adam Wathan & Steve Schoger · 有效使用字母间距 · 印刷页 117 · local-book:refactoring-ui-book#page=130

[原始记录与字段证据](references/sources.json)
