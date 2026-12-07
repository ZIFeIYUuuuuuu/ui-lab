# 嵌入控件边界与状态

暗主题输入框有明显内陷，进入错误态后状态边缘反而被原内阴影吞了。

## 在实际页面上怎么判断

用普通、焦点、错误、禁用四个状态检查输入边界。凹入只表达材质，焦点和错误应各有辨识线索。避免在主题反转时只调背景。

## 适用边界

装饰性内影变化不能代替状态语义。

## 打开对应实例

输入、清空并锁定查询槽，检查边界与状态。

- [`quality-rule/book-field-inset/recommended`](examples/recommended/index.html)。输入、清空并锁定查询槽，检查边界与状态。
- [`quality-rule/book-field-inset/avoid`](examples/avoid/index.html)。嵌入字段缺少向内的边界。
- [`quality-rule/book-field-inset/comparison`](examples/comparison/index.html)。输入、清空并锁定查询槽，检查边界与状态。 对照观察：嵌入字段缺少向内的边界。

## 把验收条件带回业务

检查暗主题、焦点、错误和禁用，分别观察内陷边界。

## 相关规则与源码

[Input 凹入处理](#/knowledge/recipe/book-input-inset)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)
