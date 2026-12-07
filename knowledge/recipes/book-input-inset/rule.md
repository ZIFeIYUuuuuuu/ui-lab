# Input 凹入处理

Input 有凹入质感，但聚焦时只有内影略微加重，用户不知道键盘现在在哪。

## 把规则落到组件

用内影组织表面，用独立焦点和错误提示说明状态。对普通、禁用与错误输入分别测试深浅表面，优先保证可读和可用。

## 适用边界

阴影太重会在浅色主题变得发脏，深色主题更难判断。

## 打开对应实例

键入交付口令，显示或隐藏内容，观察校验与凹入边。

- [`recipe/book-input-inset/recommended`](examples/recommended/index.html)。键入交付口令，显示或隐藏内容，观察校验与凹入边。
- [`recipe/book-input-inset/avoid`](examples/avoid/index.html)。输入槽缺少向内的边界线索。
- [`recipe/book-input-inset/comparison`](examples/comparison/index.html)。键入交付口令，显示或隐藏内容，观察校验与凹入边。 对照观察：输入槽缺少向内的边界线索。

## 把验收条件带回业务

独立检查输入轮廓、背景和禁用提示，实际内陷不应掩盖焦点。

## 相关规则与源码

[以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [嵌入控件边界与状态](#/knowledge/quality-rule/book-field-inset) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)
