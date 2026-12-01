# 组间距大于组内距

让标签与所属字段靠近，组与组之间适当留出更大的空间。

## 适用情境与理由

表单、列表、标题与正文

距离传达配对关系，减少错误归属。

## 实现与取舍

**MUST**　让标签与所属字段靠近，组与组之间适当留出更大的空间。

**SHOULD**　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。

空间不足时可辅以纹理、边界或其他明确分组

## 操作与参数

本地工程示例：调整密度并填写字段。标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 紧凑排列　初始未选
- 印件名称　初始为空
- 纸张规格　初始为空

## 可运行实例

- [principle/book-spacing-group/recommended](examples/recommended/index.html)　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。
- [principle/book-spacing-group/avoid](examples/avoid/index.html)　相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
- [principle/book-spacing-group/comparison](examples/comparison/index.html)　调整密度并填写字段

## 复验

1. 打开推荐案例，调整密度并填写字段。
2. 在反例上重复相同操作，检查是否出现以下现象：相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-input-inset、recipe/book-form-spacing

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-spacing-group/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93

[原始记录与字段证据](references/sources.json)
