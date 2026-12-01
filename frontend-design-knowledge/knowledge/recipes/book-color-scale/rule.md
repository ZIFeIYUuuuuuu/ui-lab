# Color Scale 色阶系统

页面出现大量近似灰色和临时计算的品牌色。

## 适用情境与理由

页面出现大量近似灰色和临时计算的品牌色。

以实际角色选锚定色，先统一中性家族，再按需补品牌和状态阶。

## 实现与取舍

**MUST**　抽取现有样式并按用途归并；先定义文字和背景端点，再补少量区别明显的灰阶并测量实际对比。

**SHOULD**　将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。

收敛后仍有极端主题例外，不能强制固定阶数。

## 操作与参数

本地工程示例：切换色板角色并检查实际控件。将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 角色　中性 / 主色 / 错误

## 可运行实例

- [recipe/book-color-scale/recommended](examples/recommended/index.html)　将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。
- [recipe/book-color-scale/avoid](examples/avoid/index.html)　跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。
- [recipe/book-color-scale/comparison](examples/comparison/index.html)　切换色板角色并检查实际控件

## 复验

1. 打开推荐案例，切换色板角色并检查实际控件。
2. 在反例上重复相同操作，检查是否出现以下现象：跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

颜色有相应文本、符号或形状，普通和大文本按适用标准实测。

## 关联知识

principle/book-limit-choices、principle/book-palette-families、principle/book-predefine-shades、principle/book-neutral-temperature、principle/book-contrast、principle/book-redundant-state、pattern/book-palette、quality-rule/book-role-colors、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-color-scale/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 限制你的选择 · 印刷页 24 · local-book:refactoring-ui-book#page=27
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 123 · local-book:refactoring-ui-book#page=136
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 124 · local-book:refactoring-ui-book#page=137
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)
