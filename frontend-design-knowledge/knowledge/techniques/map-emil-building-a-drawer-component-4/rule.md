# 拖拽高频更新走小范围渲染

作者在较长列表中观察拖拽卡顿，通过避免大量内容随手势更新减轻开销。

## 适用情境与理由

抽屉、面板和图库滑动等连续事件

作者在较长列表中观察拖拽卡顿，通过避免大量内容随手势更新减轻开销。

## 实现与取舍

**MUST**　将每帧位置变动限制在实际运动层，拖动期间同时验证滚动、焦点和长列表。

**SHOULD**　在实际移动面板上写 transform。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每个 pointermove 重渲染完整抽屉树并读取全局布局。 在包含大量子项的祖先上更新可继承变量。

把状态移出渲染路径后要额外同步最终状态与取消操作。

## 操作与参数

本地工程示例：打开面板并拖动把手。在实际移动面板上写 transform。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 后代条数　100–800，步长 100，初值 400

## 可运行实例

- [technique/map-emil-building-a-drawer-component-4/recommended](examples/recommended/index.html)　在实际移动面板上写 transform。
- [technique/map-emil-building-a-drawer-component-4/avoid](examples/avoid/index.html)　在包含大量子项的祖先上更新可继承变量。
- [technique/map-emil-building-a-drawer-component-4/comparison](examples/comparison/index.html)　打开面板并拖动把手

## 复验

1. 打开推荐案例，打开面板并拖动把手。
2. 在反例上重复相同操作，检查是否出现以下现象：在包含大量子项的祖先上更新可继承变量。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-emil-building-a-drawer-component-4/results.json)

## 来源与定位

- Emil Kowalski · Drag gesture · https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture

[原始记录与字段证据](references/sources.json)
