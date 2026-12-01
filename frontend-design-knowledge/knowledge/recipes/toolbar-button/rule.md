# 主次清晰的工具栏按钮

工作区工具栏同时有一个主要命令和多个同级次要命令。

## 适用情境与理由

有明确主命令且多个等价次操作的工具栏。

先建立视觉优先级，再只给语义相邻的次要操作编组。

## 实现与取舍

**MUST**　先用静态填充分出主次。仅在语义连续的次要组内移动单一背景层；跨组、键盘或减弱动效使用各自独立的状态。

**SHOULD**　相邻次要按钮共用悬停底色；发布命令始终拥有独立的强调填充。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

将主命令并入等权组，并给每一个按钮独立填充。

只在同级次要操作间共享背景。避免把不同风险级别的操作编组。

## 操作与参数

本地工程示例：在次要按钮间移动，再发布文档。相邻次要按钮共用悬停底色；发布命令始终拥有独立的强调填充。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/toolbar-button/recommended](examples/recommended/index.html)　相邻次要按钮共用悬停底色；发布命令始终拥有独立的强调填充。
- [recipe/toolbar-button/avoid](examples/avoid/index.html)　将主命令并入等权组，并给每一个按钮独立填充。
- [recipe/toolbar-button/comparison](examples/comparison/index.html)　在次要按钮间移动，再发布文档

## 复验

1. 打开推荐案例，在次要按钮间移动，再发布文档。
2. 在反例上重复相同操作，检查是否出现以下现象：将主命令并入等权组，并给每一个按钮独立填充。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

使用原生按钮语义，保持 :focus-visible 可见，确保名称和启用状态清晰。

## 关联知识

principle/action-hierarchy、interaction/hover-fill

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--toolbar-button/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Aragakey. · 悬浮填充 HoverFill · https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill
- Aragakey. · 共享背景 · https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF
- Aragakey. · 作为轻量卡片 · https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E5%8D%A1%E7%89%87
- Aragakey. · 作为轻量输入框 · https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E8%BE%93%E5%85%A5%E6%A1%86
- Aragakey. · 标签页 Tabs · https://wxad.design/abc/springen#%E6%A0%87%E7%AD%BE%E9%A1%B5-tabs

[原始记录与字段证据](references/sources.json)
