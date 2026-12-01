# 观察意外的决定并重建验证

遇到优秀设计时找自己想不到的决定，独立重建一小段，再比较线高、裁切、阴影和字距。

## 适用情境与理由

练习和团队走查

主动诊断差异会让原本只能感受的设计判断变得可描述。

## 实现与取舍

**MUST**　遇到优秀设计时找自己想不到的决定，独立重建一小段，再比较线高、裁切、阴影和字距。

**SHOULD**　编辑卡片的行高、字距和投影，把实际效果与原卡片并排核对。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只调卡片背景色，字面与表面关系没有可复验的控制量。

作品只作研究；应用到产品前重新核对可访问性和任务条件

## 操作与参数

本地工程示例：独立重建卡片，再与参照比较。编辑卡片的行高、字距和投影，把实际效果与原卡片并排核对。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 行高　1–2，步长 .05，初值 1.15
- 字距　0–2，步长 .1，初值 0
- 影宽　0–16，步长 1，初值 0

## 可运行实例

- [principle/book-level-up/recommended](examples/recommended/index.html)　编辑卡片的行高、字距和投影，把实际效果与原卡片并排核对。
- [principle/book-level-up/avoid](examples/avoid/index.html)　只调卡片背景色，字面与表面关系没有可复验的控制量。
- [principle/book-level-up/comparison](examples/comparison/index.html)　独立重建卡片，再与参照比较

## 复验

1. 打开推荐案例，独立重建卡片，再与参照比较。
2. 在反例上重复相同操作，检查是否出现以下现象：只调卡片背景色，字面与表面关系没有可复验的控制量。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-level-up/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 提升等级 · 印刷页 216 · local-book:refactoring-ui-book#page=232
- Adam Wathan & Steve Schoger · 提升等级 · 印刷页 218 · local-book:refactoring-ui-book#page=235

[原始记录与字段证据](references/sources.json)
