# 配色色阶与状态提示

检查背景、前景、边界和状态的色板角色；去除色相后仍能辨认错误和当前项。

## 适用情境与理由

color-system form navigation

检查背景、前景、边界和状态的色板角色；去除色相后仍能辨认错误和当前项。

## 实现与取舍

**MUST**　检查背景、前景、边界和状态的色板角色；去除色相后仍能辨认错误和当前项。

**SHOULD**　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

仅用色相区分当前项，灰度时难以判断。

所需灰阶数随主题和角色变化。

## 操作与参数

本地工程示例：切换当前项，移除颜色后再辨认。当前项由字重、边线、aria-current 共同标记；状态同时显示文字。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 灰度查看　初始未选

## 可运行实例

- [quality-rule/book-role-colors/recommended](examples/recommended/index.html)　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。
- [quality-rule/book-role-colors/avoid](examples/avoid/index.html)　仅用色相区分当前项，灰度时难以判断。
- [quality-rule/book-role-colors/comparison](examples/comparison/index.html)　切换当前项，移除颜色后再辨认

## 复验

1. 打开推荐案例，切换当前项，移除颜色后再辨认。
2. 在反例上重复相同操作，检查是否出现以下现象：仅用色相区分当前项，灰度时难以判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale、recipe/book-navigation-emphasis、recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-role-colors/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)
