# 承载筛选子流程的抽屉

在保留列表上下文的同时编辑可能需要多步的筛选条件。

## 适用情境与理由

有第二步筛选且要维持列表上下文。

采用状态清晰的内页过渡。将 Vaul 的手势仲裁用于移动承载层，桌面悬浮是独立选择。

## 实现与取舍

**MUST**　以 Dialog primitive 管理焦点；移动端先滚动，到顶且冷却结束后才交接手势。释放后按距离、方向、速度和未保存状态选择关闭或复位；多步内容用内层位移交代方向。

**SHOULD**　在抽屉内保留草稿，应用后再更新结果，取消时丢弃本轮草稿。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每次勾选都立即改变底层结果，即使随后取消。

将桌面悬浮尺寸和移动端滚动仲裁分别验证。关闭前处理未提交状态。

## 操作与参数

本地工程示例：打开筛选并应用条件。在抽屉内保留草稿，应用后再更新结果，取消时丢弃本轮草稿。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/filter-drawer/recommended](examples/recommended/index.html)　在抽屉内保留草稿，应用后再更新结果，取消时丢弃本轮草稿。
- [recipe/filter-drawer/avoid](examples/avoid/index.html)　每次勾选都立即改变底层结果，即使随后取消。
- [recipe/filter-drawer/comparison](examples/comparison/index.html)　打开筛选并应用条件

## 复验

1. 打开推荐案例，打开筛选并应用条件。
2. 在反例上重复相同操作，检查是否出现以下现象：每次勾选都立即改变底层结果，即使随后取消。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

提供标题与关闭控件，打开时进入面板，关闭后把焦点还给触发器。

## 关联知识

principle/functional-motion、pattern/floating-drawer、interaction/drawer-dismiss、technique/dialog-primitive-focus、technique/direct-drawer-transform

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--filter-drawer/results.json)

## 来源与定位

- Aragakey. · 价值一：服务功能 · https://wxad.design/abc/functional-motion#%E4%BB%B7%E5%80%BC%E4%B8%80%EF%BC%9A%E6%9C%8D%E5%8A%A1%E5%8A%9F%E8%83%BD
- Aragakey. · 桌面端 Drawer · https://wxad.design/abc/drawer#%E6%A1%8C%E9%9D%A2%E7%AB%AF-drawer
- Emil Kowalski · Scrolling · https://emilkowal.ski/ui/building-a-drawer-component#scrolling
- Emil Kowalski · Snap points · https://emilkowal.ski/ui/building-a-drawer-component#snap-points
- Emil Kowalski · Background animation · https://emilkowal.ski/ui/building-a-drawer-component#background-animation
- Emil Kowalski · Drag gesture · https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture
- Emil Kowalski · Inputs · https://emilkowal.ski/ui/building-a-drawer-component#inputs
- Aragakey. · 滑动交互 · https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92
- Aragakey. · 连接 · https://wxad.design/abc/drawer#%E8%BF%9E%E6%8E%A5
- Emil Kowalski · Anatomy · https://emilkowal.ski/ui/building-a-drawer-component#anatomy

[原始记录与字段证据](references/sources.json)
