# 让素材变化来自一套生成规则

作者从输入到视觉结果的映射解释生成艺术，规则可以保留输入特征。

## 适用情境与理由

品牌展示或可重播的生成图形

记录输入、种子和可控的输出维度，验证同类输入的可辨识性。

## 实现与取舍

**MUST**　记录输入、种子和可控的输出维度，验证同类输入的可辨识性。

**SHOULD**　用固定种子和有限的角度与色阶生成可重建的印花。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

告警等级用任意随机颜色编码，用户无法稳定辨认风险。 每次刷新随机抽取，即使种子相同也无法还原。

随机性可扩展变化，但难以覆蓋所有可读和对比状态。

## 操作与参数

本地工程示例：改变生成种子。用固定种子和有限的角度与色阶生成可重建的印花。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 种子　初值 13

## 可运行实例

- [principle/map-wxad-generative-6/recommended](examples/recommended/index.html)　用固定种子和有限的角度与色阶生成可重建的印花。
- [principle/map-wxad-generative-6/avoid](examples/avoid/index.html)　每次刷新随机抽取，即使种子相同也无法还原。
- [principle/map-wxad-generative-6/comparison](examples/comparison/index.html)　改变生成种子

## 复验

1. 打开推荐案例，改变生成种子。
2. 在反例上重复相同操作，检查是否出现以下现象：每次刷新随机抽取，即使种子相同也无法还原。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-generative-6/results.json)

## 来源与定位

- Aragakey. · 用代码生成艺术，是一种正向的过程 · https://wxad.design/abc/generative#%E7%94%A8%E4%BB%A3%E7%A0%81%E7%94%9F%E6%88%90%E8%89%BA%E6%9C%AF%EF%BC%8C%E6%98%AF%E4%B8%80%E7%A7%8D%E6%AD%A3%E5%90%91%E7%9A%84%E8%BF%87%E7%A8%8B

[原始记录与字段证据](references/sources.json)
