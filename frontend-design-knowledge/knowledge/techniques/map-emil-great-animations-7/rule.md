# 过渡允许即时反向输入

作者用连续开合演示可打断动画，并指出 CSS transition 能从中途重新定目标。

## 适用情境与理由

菜单、抽屉和浮层需要快速反向切换时

作者用连续开合演示可打断动画，并指出 CSS transition 能从中途重新定目标。

## 实现与取舍

**MUST**　为正在关闭和重新打开提供有效事件，从当前画面采样进度，不依赖动画结束释放操作。

**SHOULD**　CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

快速按下 Escape 后弹窗仍过一秒才开始关闭。 每次切换用新节点从端点重播，反向时出现位置跳跃。

业务提交与过渡中断应使用不同生命周期。

## 操作与参数

本地工程示例：在途中反向切换。CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 慢放　初始未选

## 可运行实例

- [technique/map-emil-great-animations-7/recommended](examples/recommended/index.html)　CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。
- [technique/map-emil-great-animations-7/avoid](examples/avoid/index.html)　每次切换用新节点从端点重播，反向时出现位置跳跃。
- [technique/map-emil-great-animations-7/comparison](examples/comparison/index.html)　在途中反向切换

## 复验

1. 打开推荐案例，在途中反向切换。
2. 在反例上重复相同操作，检查是否出现以下现象：每次切换用新节点从端点重播，反向时出现位置跳跃。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-emil-great-animations-7/results.json)

## 来源与定位

- Emil Kowalski · Great animations are interruptible · https://emilkowal.ski/ui/great-animations#great-animations-are-interruptible

[原始记录与字段证据](references/sources.json)
