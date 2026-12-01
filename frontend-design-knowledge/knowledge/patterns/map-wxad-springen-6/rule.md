# 同组目标共用一个 HoverFill

作者在相邻同父元素间共享背景，目标变更时沿用同一可见对象。

## 适用情境与理由

同组轻量动作够近且强调只有一个瞬时目标时

作者在相邻同父元素间共享背景，目标变更时沿用同一可见对象。

## 实现与取舍

**MUST**　以显式交互组管理指针、焦点和触控目标；更新几何位置时保持同一层。

**SHOULD**　观察背景从前一按钮移动至后一按钮，并检查跨组和焦点行为。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

对支持多选和并行高亮的项目共用唯一一个选中背景。 逐项独立绘制悬停反馈，组间缺少连续性。

自动按 DOM 邻近分组会误合并，移出整组与跨项切换要分开。

## 操作与参数

本地工程示例：连续经过同组按钮。观察背景从前一按钮移动至后一按钮，并检查跨组和焦点行为。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/map-wxad-springen-6/recommended](examples/recommended/index.html)　观察背景从前一按钮移动至后一按钮，并检查跨组和焦点行为。
- [pattern/map-wxad-springen-6/avoid](examples/avoid/index.html)　逐项独立绘制悬停反馈，组间缺少连续性。
- [pattern/map-wxad-springen-6/comparison](examples/comparison/index.html)　连续经过同组按钮

## 复验

1. 打开推荐案例，连续经过同组按钮。
2. 在反例上重复相同操作，检查是否出现以下现象：逐项独立绘制悬停反馈，组间缺少连续性。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-wxad-springen-6/results.json)

## 来源与定位

- Aragakey. · 共享背景 · https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF

[原始记录与字段证据](references/sources.json)
