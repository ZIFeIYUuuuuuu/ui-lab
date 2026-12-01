# Drawer 视觉层次

保留页面上下文，同时用滑出侧层编辑或筛选。

## 适用情境与理由

保留页面上下文，同时用滑出侧层编辑或筛选。

把前景承载层和后台色面分开；在边缘保持有意义的近影，必要时加遮罩。

## 实现与取舍

**MUST**　先验证前后色面，再以内边强调、短扩散影或遮罩择一；窄屏占满时减少无用边影，确保面板顶部和 Action 区仍能识别。

**SHOULD**　比较面板、间隔、遮罩和背景的分离。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

观察层次线索减弱后面板边缘的变化。

强遮罩会切断参照，装饰重叠可能遮挡后台操作。

## 操作与参数

本地工程示例：打开分层抽屉。比较面板、间隔、遮罩和背景的分离。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/book-drawer-layering/recommended](examples/recommended/index.html)　比较面板、间隔、遮罩和背景的分离。
- [recipe/book-drawer-layering/avoid](examples/avoid/index.html)　观察层次线索减弱后面板边缘的变化。
- [recipe/book-drawer-layering/comparison](examples/comparison/index.html)　打开分层抽屉

## 复验

1. 打开推荐案例，打开分层抽屉。
2. 在反例上重复相同操作，检查是否出现以下现象：观察层次线索减弱后面板边缘的变化。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

根据实际模态性管理焦点与后台交互；保留键盘关闭。

## 关联知识

principle/book-elevation、principle/book-overlap、principle/book-flat-depth、pattern/book-elevation、pattern/book-layered、quality-rule/book-depth-scale、quality-rule/book-responsive-width

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-drawer-layering/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)
