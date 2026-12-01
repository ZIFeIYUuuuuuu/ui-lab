# 为抽屉手势定义分支和停点

抽屉对越界拖动以及释放时的运动方向和强弱分别处理，也可以提供多个停靠位置。

## 适用情境与理由

同一张桌面或地图面板需要多档可见高度时

抽屉对越界拖动以及释放时的运动方向和强弱分别处理，也可以提供多个停靠位置。

## 实现与取舍

**MUST**　明确拖拽、释放、取消、停靠状态；内容可滚动时先判定滚动归属。

**SHOULD**　在面板把手上拖动，观察释放后的停点以及内容滚动归属。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

简单确认弹窗需要清晰的确定与取消，却只能靠多档滑动完成。 对照拖动归属与关闭阈值，观察误关闭。

多个停点增加状态和手势冲突，移动端软键盘还会改变可视高度。

## 操作与参数

本地工程示例：拖动并停靠抽屉。在面板把手上拖动，观察释放后的停点以及内容滚动归属。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/map-wxad-drawer-6/recommended](examples/recommended/index.html)　在面板把手上拖动，观察释放后的停点以及内容滚动归属。
- [pattern/map-wxad-drawer-6/avoid](examples/avoid/index.html)　对照拖动归属与关闭阈值，观察误关闭。
- [pattern/map-wxad-drawer-6/comparison](examples/comparison/index.html)　拖动并停靠抽屉

## 复验

1. 打开推荐案例，拖动并停靠抽屉。
2. 在反例上重复相同操作，检查是否出现以下现象：对照拖动归属与关闭阈值，观察误关闭。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-wxad-drawer-6/results.json)

## 来源与定位

- Aragakey. · 滑动交互 · https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92

[原始记录与字段证据](references/sources.json)
