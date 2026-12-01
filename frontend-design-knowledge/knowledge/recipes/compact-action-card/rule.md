# 紧凑工作台中的可操作卡片

多个相邻卡片都是可进入的条目，默认视觉需要克制。

## 适用情境与理由

用途一致的紧凑列表卡片。

用内容层级表达信息，用更弱的共享背景表达指针目标。组合跨文章，需在卡片的实际尺寸下试验。

## 实现与取舍

**MUST**　先区分标题和辅助信息，再从较小的缩放幅度试起；只改变装饰层，键盘可单独操作内嵌命令。

**SHOULD**　卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

固定宽度和大内距挤压卡片，主动作与对象分离。

同组卡片用途一致，具有清晰主入口。跨行或异高时先对照静态反馈，出组后清除背景。

## 操作与参数

本地工程示例：收窄卡片并执行归档。卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 可用宽度　170–500，步长 1，初值 330

## 可运行实例

- [recipe/compact-action-card/recommended](examples/recommended/index.html)　卡片按内容限宽，字号与内距独立变化，主动作紧邻对象。
- [recipe/compact-action-card/avoid](examples/avoid/index.html)　固定宽度和大内距挤压卡片，主动作与对象分离。
- [recipe/compact-action-card/comparison](examples/comparison/index.html)　收窄卡片并执行归档

## 复验

1. 打开推荐案例，收窄卡片并执行归档。
2. 在反例上重复相同操作，检查是否出现以下现象：固定宽度和大内距挤压卡片，主动作与对象分离。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

使用可聚焦的链接或按钮作为主入口。支持无指针与减弱动效。

## 关联知识

principle/action-hierarchy、interaction/hover-fill

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--compact-action-card/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Aragakey. · 悬浮填充 HoverFill · https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill
- Aragakey. · 共享背景 · https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF
- Aragakey. · 作为轻量卡片 · https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E5%8D%A1%E7%89%87
- Aragakey. · 作为轻量输入框 · https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E8%BE%93%E5%85%A5%E6%A1%86
- Aragakey. · 标签页 Tabs · https://wxad.design/abc/springen#%E6%A0%87%E7%AD%BE%E9%A1%B5-tabs

[原始记录与字段证据](references/sources.json)
