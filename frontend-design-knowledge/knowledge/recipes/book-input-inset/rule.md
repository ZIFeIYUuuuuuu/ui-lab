# Input 凹入处理

需要让可编辑区域与外层面板和前景按钮不同。

## 适用情境与理由

需要让可编辑区域与外层面板和前景按钮不同。

用内顶暗边及微亮下沿表明内凹，可辅以相邻色面。

## 实现与取舍

**MUST**　只在输入区域内部应用弱 inset，分别在明暗主题校准；用外圈或其他可识别状态表达焦点与错误。

**SHOULD**　凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

所有状态采用同一弱边界，错误缺少就近说明。

阴影太重会在浅色主题变得发脏，深色主题更难判断。

## 操作与参数

本地工程示例：改变主题并检查字段状态。凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 暗色　初始未选
- 锁定　初始未选
- 印量　初值 100

## 可运行实例

- [recipe/book-input-inset/recommended](examples/recommended/index.html)　凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。
- [recipe/book-input-inset/avoid](examples/avoid/index.html)　所有状态采用同一弱边界，错误缺少就近说明。
- [recipe/book-input-inset/comparison](examples/comparison/index.html)　改变主题并检查字段状态

## 复验

1. 打开推荐案例，改变主题并检查字段状态。
2. 在反例上重复相同操作，检查是否出现以下现象：所有状态采用同一弱边界，错误缺少就近说明。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

持续可读的 label、错误信息和可见焦点。

## 关联知识

principle/book-light-direction、principle/book-flat-depth、principle/book-spacing-group、pattern/book-light-profile、pattern/book-spacing-groups、quality-rule/book-field-inset、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-input-inset/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)
