# Color Scale 色阶系统

加了新的主题之后，背景颜色看起来漂亮，组件却找不到专供悬停和错误使用的同组色。

## 把规则落到组件

从中性、品牌和反馈角色建立语义色阶，再把表面、文字和交互态映射过去。检查具体控件，而不是只比较色带。

## 适用边界

收敛后仍有极端主题例外，不能强制固定阶数。

## 打开对应实例

移动色相锚点并导出 CSS，核对预览与导出令牌。

- [`recipe/book-color-scale/recommended`](examples/recommended/index.html)。移动色相锚点并导出 CSS，核对预览与导出令牌。
- [`recipe/book-color-scale/avoid`](examples/avoid/index.html)。表面、边线和文字取自同一明度。
- [`recipe/book-color-scale/comparison`](examples/comparison/index.html)。移动色相锚点并导出 CSS，核对预览与导出令牌。 对照观察：表面、边线和文字取自同一明度。

## 把验收条件带回业务

给出品牌、表面和语义 token 关系及其应用任务。

## 相关规则与源码

[先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [中性与品牌色阶](#/knowledge/pattern/book-palette) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 限制你的选择 · 印刷页 24 · local-book:refactoring-ui-book#page=27
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 123 · local-book:refactoring-ui-book#page=136
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 124 · local-book:refactoring-ui-book#page=137
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)
