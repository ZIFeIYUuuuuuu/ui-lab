# Card 间距与深度

桌面卡片挤到手机时比例失衡，或列表边框过重。

## 适用情境与理由

桌面卡片挤到手机时比例失衡，或列表边框过重。

为媒体、正文和操作各分配最适宽度，用局部间距和表面表达关系。

## 实现与取舍

**MUST**　设置内容导向 max-width 与可缩宽度，在窄屏重排图片及操作；让字号和 padding 独立，混字号标题与同排动作按基线对齐，先用表面差和间距比较边框减少后的结果。

**SHOULD**　卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

固定宽度和大内距挤压卡片，主动作与对象分离。

独立尺寸增加响应式状态，浅色深度需要实测。

## 操作与参数

本地工程示例：收窄卡片并执行归档。卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 可用宽度　170–500，步长 1，初值 330

## 可运行实例

- [recipe/book-card-spacing-depth/recommended](examples/recommended/index.html)　卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。
- [recipe/book-card-spacing-depth/avoid](examples/avoid/index.html)　固定宽度和大内距挤压卡片，主动作与对象分离。
- [recipe/book-card-spacing-depth/comparison](examples/comparison/index.html)　收窄卡片并执行归档

## 复验

1. 打开推荐案例，收窄卡片并执行归档。
2. 在反例上重复相同操作，检查是否出现以下现象：固定宽度和大内距挤压卡片，主动作与对象分离。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

清楚区分卡片主链接与嵌套按钮，保留焦点和读序。

## 关联知识

principle/book-grid-width、principle/book-independent-sizing、principle/book-spacing-group、principle/book-baseline、principle/book-flat-depth、principle/book-fewer-borders、pattern/book-width-fit、pattern/book-spacing-groups、pattern/book-elevation、pattern/book-baseline、quality-rule/book-responsive-width、quality-rule/book-group-spacing、quality-rule/book-text-rhythm

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-card-spacing-depth/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119

[原始记录与字段证据](references/sources.json)
