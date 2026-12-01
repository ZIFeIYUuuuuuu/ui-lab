# 抽屉停点提供稳定的层级位置

作者说明抽屉可固定于多个可操作高度，而释放行为受拖拽位置和速度影响。

## 适用情境与理由

地图详情或内容面板需要预览、展开等状态时

作者说明抽屉可固定于多个可操作高度，而释放行为受拖拽位置和速度影响。

## 实现与取舍

**MUST**　定义有序停点，按速度和位置决策，给键盘用户同等切换入口。

**SHOULD**　在面板把手上拖动，观察释放后的停点以及内容滚动归属。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

多档抽屉每次激活自动跳过半展开状态且没有恢复入口。 对照拖动归属与关闭阈值，观察误关闭。

更多状态使方向判断和键盘逻辑复杂，窄屏需适配内容高度。

## 操作与参数

本地工程示例：拖动并停靠抽屉。在面板把手上拖动，观察释放后的停点以及内容滚动归属。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/map-emil-building-a-drawer-component-10/recommended](examples/recommended/index.html)　在面板把手上拖动，观察释放后的停点以及内容滚动归属。
- [pattern/map-emil-building-a-drawer-component-10/avoid](examples/avoid/index.html)　对照拖动归属与关闭阈值，观察误关闭。
- [pattern/map-emil-building-a-drawer-component-10/comparison](examples/comparison/index.html)　拖动并停靠抽屉

## 复验

1. 打开推荐案例，拖动并停靠抽屉。
2. 在反例上重复相同操作，检查是否出现以下现象：对照拖动归属与关闭阈值，观察误关闭。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-emil-building-a-drawer-component-10/results.json)

## 来源与定位

- Emil Kowalski · Snap points · https://emilkowal.ski/ui/building-a-drawer-component#snap-points

[原始记录与字段证据](references/sources.json)
