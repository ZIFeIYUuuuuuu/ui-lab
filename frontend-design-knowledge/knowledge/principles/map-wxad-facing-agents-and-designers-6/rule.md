# 给走查意见附上 DOM 锚点

作者的协作案例将评论与具体元素绑定，从预览中导出可定位的修改意见。

## 适用情境与理由

多个角色在可运行预览上共同检查时

走查报告记下可复现步骤、元素与期望终态，再限定修改范围。

## 实现与取舍

**MUST**　走查报告记下可复现步骤、元素与期望终态，再限定修改范围。

**SHOULD**　按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只把没有状态或元素位置的批注截图交给实现者。 把数组位置当引用，重排后同一个下标命中另一对象。

界面迭代可能使选择器失效，需要稳定定位和描述共存。

## 操作与参数

本地工程示例：选择对象，再改变排列。按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 对象批注　初始为空

## 可运行实例

- [principle/map-wxad-facing-agents-and-designers-6/recommended](examples/recommended/index.html)　按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。
- [principle/map-wxad-facing-agents-and-designers-6/avoid](examples/avoid/index.html)　把数组位置当引用，重排后同一个下标命中另一对象。
- [principle/map-wxad-facing-agents-and-designers-6/comparison](examples/comparison/index.html)　选择对象，再改变排列

## 复验

1. 打开推荐案例，选择对象，再改变排列。
2. 在反例上重复相同操作，检查是否出现以下现象：把数组位置当引用，重排后同一个下标命中另一对象。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-facing-agents-and-designers-6/results.json)

## 来源与定位

- Aragakey. · 讨论与走查 · https://wxad.design/abc/facing-agents-and-designers#%E8%AE%A8%E8%AE%BA%E4%B8%8E%E8%B5%B0%E6%9F%A5

[原始记录与字段证据](references/sources.json)
