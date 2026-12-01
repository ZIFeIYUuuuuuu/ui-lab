# 添加与退出使用不同透明度时机

作者保留增删项自身尺寸，先移动再显现，退出时先降低透明度，并克制批量逐项动效。

## 适用情境与理由

少量、可以追踪位置的条目增删

用占位或布局过渡处理邻项位移，让退出对象减弱后从列表流程撤下。

## 实现与取舍

**MUST**　用占位或布局过渡处理邻项位移，让退出对象减弱后从列表流程撤下。

**SHOULD**　用网格轨道和不同时序的透明度过渡保留退出空间。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时移除几十条消息却等每行淡出后才允许下一次操作。 立即卸载标签，后续项目瞬间跳位。

大量行逐项停顿会打断扫读，批量更新可直接落位。

## 操作与参数

本地工程示例：添加或移除标签。用网格轨道和不同时序的透明度过渡保留退出空间。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-functional-motion-6/recommended](examples/recommended/index.html)　用网格轨道和不同时序的透明度过渡保留退出空间。
- [principle/map-wxad-functional-motion-6/avoid](examples/avoid/index.html)　立即卸载标签，后续项目瞬间跳位。
- [principle/map-wxad-functional-motion-6/comparison](examples/comparison/index.html)　添加或移除标签

## 复验

1. 打开推荐案例，添加或移除标签。
2. 在反例上重复相同操作，检查是否出现以下现象：立即卸载标签，后续项目瞬间跳位。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-functional-motion-6/results.json)

## 来源与定位

- Aragakey. · 添加和删除的细节：Alert / Tag · https://wxad.design/abc/functional-motion#%E6%B7%BB%E5%8A%A0%E5%92%8C%E5%88%A0%E9%99%A4%E7%9A%84%E7%BB%86%E8%8A%82%EF%BC%9Aalert-%2F-tag

[原始记录与字段证据](references/sources.json)
