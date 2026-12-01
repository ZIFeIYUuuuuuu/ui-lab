# 按主要使用尺度挑字体

小字重阅读性，看 x-height、字重和字体在真实内容上的表现。

## 适用情境与理由

正文与标题分别选择

显示字体的细节不一定适合小字号文本。

## 实现与取舍

**MUST**　小字重阅读性，看 x-height、字重和字体在真实内容上的表现。

**SHOULD**　正文继承宿主字族，在实际字号下比较中英文字和数字。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

正文强制使用另一套字体，与宿主的字体设置脱节。

中文字体字重和回退需按目标终端验证

## 操作与参数

本地工程示例：切换宿主字体。正文继承宿主字族，在实际字号下比较中英文字和数字。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 宿主字体　system-ui / Georgia / monospace

## 可运行实例

- [principle/book-choose-fonts/recommended](examples/recommended/index.html)　正文继承宿主字族，在实际字号下比较中英文字和数字。
- [principle/book-choose-fonts/avoid](examples/avoid/index.html)　正文强制使用另一套字体，与宿主的字体设置脱节。
- [principle/book-choose-fonts/comparison](examples/comparison/index.html)　切换宿主字体

## 复验

1. 打开推荐案例，切换宿主字体。
2. 在反例上重复相同操作，检查是否出现以下现象：正文强制使用另一套字体，与宿主的字体设置脱节。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-choose-fonts/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 使用好的字体 · 印刷页 94 · local-book:refactoring-ui-book#page=105
- Adam Wathan & Steve Schoger · 使用好的字体 · 印刷页 96 · local-book:refactoring-ui-book#page=107

[原始记录与字段证据](references/sources.json)
