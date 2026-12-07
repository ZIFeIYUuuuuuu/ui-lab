# 间距分组

连续表单里，两个字段看起来和自己的提示一样远。一改校验状态，整个页面就需要重新猜分组。

## 模式如何工作

为组内、组间和区块之间设不同的距离令牌。每个字段和说明一起排布，错误出现时仍在同一组。比较不同密度下相同的距离比与读序。

## 适用边界

过密界面不能牺牲目标大小和错误提示。

## 打开对应实例

在设置树中打开通知与导出分支，选择其中具体子项。

- [`pattern/book-spacing-groups/recommended`](examples/recommended/index.html)。在设置树中打开通知与导出分支，选择其中具体子项。
- [`pattern/book-spacing-groups/avoid`](examples/avoid/index.html)。子项缺少体现归属的缩进。
- [`pattern/book-spacing-groups/comparison`](examples/comparison/index.html)。在设置树中打开通知与导出分支，选择其中具体子项。 对照观察：子项缺少体现归属的缩进。

## 把验收条件带回业务

测关系和分区，避免单纯换所有空白。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Input 凹入处理](#/knowledge/recipe/book-input-inset) · [Form 间距系统](#/knowledge/recipe/book-form-spacing) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [从宽裕留白逐步收紧](#/knowledge/principle/book-start-spacious) · [间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93

[原始记录与字段证据](references/sources.json)
