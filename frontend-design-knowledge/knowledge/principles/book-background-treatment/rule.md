# 以低干扰背景塑造区块

背景色、渐变、图案或简单形状可丰富分区，保持内容的对比。

## 适用情境与理由

简单营销区块与内容分段

较弱的装饰能保持布局识别又不抢夺前景。

## 实现与取舍

**MUST**　背景色、渐变、图案或简单形状可丰富分区，保持内容的对比。

**SHOULD**　保留原生复选框，以低对比表面和单条强调边标记选中组。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。

明暗不均或密集正文优先可读性

## 操作与参数

本地工程示例：选择校对项目。保留原生复选框，以低对比表面和单条强调边标记选中组。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 封面　初始已选
- 目录　初始未选
- 正文　初始未选

## 可运行实例

- [principle/book-background-treatment/recommended](examples/recommended/index.html)　保留原生复选框，以低对比表面和单条强调边标记选中组。
- [principle/book-background-treatment/avoid](examples/avoid/index.html)　每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
- [principle/book-background-treatment/comparison](examples/comparison/index.html)　选择校对项目

## 复验

1. 打开推荐案例，选择校对项目。
2. 在反例上重复相同操作，检查是否出现以下现象：每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-background-treatment/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 198 · local-book:refactoring-ui-book#page=214
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 199 · local-book:refactoring-ui-book#page=215

[原始记录与字段证据](references/sources.json)
