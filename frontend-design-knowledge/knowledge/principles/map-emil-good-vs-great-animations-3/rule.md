# 曲线要匹配进入和在场移动

作者用已在画面的对象解释加速然后减速，常见的进入场景则优先考虑快速响应。

## 适用情境与理由

需要为元素进入、退出和屏内位移定义不同曲线

对比同距离与时长下的起步时间和落点感，减少动态偏好下移除位移。

## 实现与取舍

**MUST**　对比同距离与时长下的起步时间和落点感，减少动态偏好下移除位移。

**SHOULD**　进入使用快速起步的 ease-out，在场位移使用 ease-in-out，两个场景共享距离和时长。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

在用户点击后用迟缓起步曲线让短菜单感觉没有响应。 无论对象是否在场，都使用起步缓慢的 ease-in。

强曲线会让长距离对象速度突变；具体形状还需可视验证。

## 操作与参数

本地工程示例：在同一距离和时长下切换运动场景。进入使用快速起步的 ease-out，在场位移使用 ease-in-out，两个场景共享距离和时长。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 场景　进入 / 在场位移

## 可运行实例

- [principle/map-emil-good-vs-great-animations-3/recommended](examples/recommended/index.html)　进入使用快速起步的 ease-out，在场位移使用 ease-in-out，两个场景共享距离和时长。
- [principle/map-emil-good-vs-great-animations-3/avoid](examples/avoid/index.html)　无论对象是否在场，都使用起步缓慢的 ease-in。
- [principle/map-emil-good-vs-great-animations-3/comparison](examples/comparison/index.html)　在同一距离和时长下切换运动场景

## 复验

1. 打开推荐案例，在同一距离和时长下切换运动场景。
2. 在反例上重复相同操作，检查是否出现以下现象：无论对象是否在场，都使用起步缓慢的 ease-in。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-good-vs-great-animations-3/results.json)

## 来源与定位

- Emil Kowalski · Use the right easing · https://emilkowal.ski/ui/good-vs-great-animations#use-the-right-easing

[原始记录与字段证据](references/sources.json)
