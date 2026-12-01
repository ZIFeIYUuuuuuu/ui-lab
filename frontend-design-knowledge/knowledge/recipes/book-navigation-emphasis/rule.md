# Navigation 当前项

导航项全部突出，难判断当前页和任务路径。

## 适用情境与理由

导航项全部突出，难判断当前页和任务路径。

弱化其余项，给当前位置少量形状、边线或字重线索。

## 实现与取舍

**MUST**　维持布局，以边线和明显字形标识当前项并控制其余项；Tabs 原语仅应用其选择语义，页面导航使用 aria-current。

**SHOULD**　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

仅用色相区分当前项，灰度时难以判断。

过度弱化会使其他链接难发现。

## 操作与参数

本地工程示例：切换当前项，移除颜色后再辨认。当前项由字重、边线、aria-current 共同标记；状态同时显示文字。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 灰度查看　初始未选

## 可运行实例

- [recipe/book-navigation-emphasis/recommended](examples/recommended/index.html)　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。
- [recipe/book-navigation-emphasis/avoid](examples/avoid/index.html)　仅用色相区分当前项，灰度时难以判断。
- [recipe/book-navigation-emphasis/comparison](examples/comparison/index.html)　切换当前项，移除颜色后再辨认

## 复验

1. 打开推荐案例，切换当前项，移除颜色后再辨认。
2. 在反例上重复相同操作，检查是否出现以下现象：仅用色相区分当前项，灰度时难以判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

非颜色线索、可见键盘焦点和适当的状态属性。

## 关联知识

principle/book-deemphasis、principle/book-link-emphasis、principle/book-accent-border、principle/book-redundant-state、pattern/book-hierarchy、pattern/book-accent、quality-rule/book-active-nav、quality-rule/book-role-colors

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-navigation-emphasis/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 通过取消强调来强调 · 印刷页 39 · local-book:refactoring-ui-book#page=43
- Adam Wathan & Steve Schoger · 并非每个链接都需要颜色 · 印刷页 109 · local-book:refactoring-ui-book#page=122
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 198 · local-book:refactoring-ui-book#page=214
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 199 · local-book:refactoring-ui-book#page=215
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144

[原始记录与字段证据](references/sources.json)
