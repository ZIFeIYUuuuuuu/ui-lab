# 浮层从真实触发位置生长

作者以菜单与触发按钮的关系说明缩放锚点应指向来源，并指出中间起始点会削弱联系。

## 适用情境与理由

触发器旁的弹出元素有明确定点时

根据实际放置侧和箭头位置设置 transform-origin，翻转后同步更新。

## 实现与取舍

**MUST**　根据实际放置侧和箭头位置设置 transform-origin，翻转后同步更新。

**SHOULD**　测量触发按钮中心和已落位面板的矩形，将触发点换算到面板自己的坐标系。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

菜单在按钮上方翻转后，动画仍从离按钮最远的上边生长。 面板位置虽随按钮变化，但一律从自身中心缩放。

远程触发、无固定锚点或边界翻转需要回退。

## 操作与参数

本地工程示例：在不同触发点打开面板并观察生长原点。测量触发按钮中心和已落位面板的矩形，将触发点换算到面板自己的坐标系。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-emil-good-vs-great-animations-2/recommended](examples/recommended/index.html)　测量触发按钮中心和已落位面板的矩形，将触发点换算到面板自己的坐标系。
- [principle/map-emil-good-vs-great-animations-2/avoid](examples/avoid/index.html)　面板位置虽随按钮变化，但一律从自身中心缩放。
- [principle/map-emil-good-vs-great-animations-2/comparison](examples/comparison/index.html)　在不同触发点打开面板并观察生长原点

## 复验

1. 打开推荐案例，在不同触发点打开面板并观察生长原点。
2. 在反例上重复相同操作，检查是否出现以下现象：面板位置虽随按钮变化，但一律从自身中心缩放。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-good-vs-great-animations-2/results.json)

## 来源与定位

- Emil Kowalski · Origin-aware animations · https://emilkowal.ski/ui/good-vs-great-animations#origin-aware-animations

[原始记录与字段证据](references/sources.json)
