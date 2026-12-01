# Dialog 高程

模态确认看起来和普通页面块一样。

## 适用情境与理由

模态确认看起来和普通页面块一样。

以可辨的表面和高程分隔任务焦点，避免仅堆大阴影。

## 实现与取舍

**MUST**　对照现有 modal 原语，把遮罩、surface 和阴影 token 分开；浅、暗主题分别检查接触影与扩散影。

**SHOULD**　以独立遮罩、近影与扩散影表达模态层级，暗色主题增加可见边缘。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

保留相同模态语义但移除遮罩和投影，比对前后表面的视觉分离。

遮罩会弱化上下文，大模糊在部分设备有成本。

## 操作与参数

本地工程示例：在两种主题下打开高程对话框。以独立遮罩、近影与扩散影表达模态层级，暗色主题增加可见边缘。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 暗色主题　初始未选

## 可运行实例

- [recipe/book-dialog-elevation/recommended](examples/recommended/index.html)　以独立遮罩、近影与扩散影表达模态层级，暗色主题增加可见边缘。
- [recipe/book-dialog-elevation/avoid](examples/avoid/index.html)　保留相同模态语义但移除遮罩和投影，比对前后表面的视觉分离。
- [recipe/book-dialog-elevation/comparison](examples/comparison/index.html)　在两种主题下打开高程对话框

## 复验

1. 打开推荐案例，在两种主题下打开高程对话框。
2. 在反例上重复相同操作，检查是否出现以下现象：保留相同模态语义但移除遮罩和投影，比对前后表面的视觉分离。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

模态标题、适当初始焦点、Escape 和关闭后焦点回归独立于视觉层。

## 关联知识

principle/book-elevation、principle/book-two-shadows、principle/book-action-semantics、pattern/book-hierarchy、pattern/book-elevation、quality-rule/book-depth-scale、quality-rule/book-action-weight

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-dialog-elevation/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186

[原始记录与字段证据](references/sources.json)
