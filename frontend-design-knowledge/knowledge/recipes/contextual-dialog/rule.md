# 保留触发上下文的确认对话框

需要在当前页面对低频、具有明确入口的操作二次确认。

## 适用情境与理由

可见触发控件发起的低频确认。

为明确可见的触发点使用克制的变换原点，高频或减弱动效场景即时呈现。

## 实现与取舍

**MUST**　指针从可见触发位置展开；键盘可用触发器中心，无稳定锚点或减弱动效则即时出现。外观动画与焦点进入、返回独立。

**SHOULD**　在触发处记录对象，用原生模态对话框显示其名称；确认只改变该对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

弹层只显示通用确认，确认动作始终使用首项，容易修改错误对象。

低频打开可用轻量展开。频繁出现时优先即时呈现。

## 操作与参数

本地工程示例：从不同条目打开确认，再返回原条目。在触发处记录对象，用原生模态对话框显示其名称；确认只改变该对象。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/contextual-dialog/recommended](examples/recommended/index.html)　在触发处记录对象，用原生模态对话框显示其名称；确认只改变该对象。
- [recipe/contextual-dialog/avoid](examples/avoid/index.html)　弹层只显示通用确认，确认动作始终使用首项，容易修改错误对象。
- [recipe/contextual-dialog/comparison](examples/comparison/index.html)　从不同条目打开确认，再返回原条目

## 复验

1. 打开推荐案例，从不同条目打开确认，再返回原条目。
2. 在反例上重复相同操作，检查是否出现以下现象：弹层只显示通用确认，确认动作始终使用首项，容易修改错误对象。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

保留 Dialog 标题、Escape 和焦点回归。危险操作的默认焦点落在安全选项。

## 关联知识

principle/action-hierarchy、principle/functional-motion、principle/frequent-actions、interaction/dialog-click-origin、technique/dialog-primitive-focus

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--contextual-dialog/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Aragakey. · 价值一：服务功能 · https://wxad.design/abc/functional-motion#%E4%BB%B7%E5%80%BC%E4%B8%80%EF%BC%9A%E6%9C%8D%E5%8A%A1%E5%8A%9F%E8%83%BD
- Emil Kowalski · Frequency of use · https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use
- Aragakey. · 点击来源放大 · https://wxad.design/abc/spross#%E7%82%B9%E5%87%BB%E6%9D%A5%E6%BA%90%E6%94%BE%E5%A4%A7
- Emil Kowalski · Anatomy · https://emilkowal.ski/ui/building-a-drawer-component#anatomy

[原始记录与字段证据](references/sources.json)
