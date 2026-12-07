# 用双重线索表达状态

列表只用一抹绿和红表示是否通过，调成灰阶后，两个状态就看起来一样。

## 迁移前先弄清它解决什么

同时用文字、图标或边界形式传达状态。颜色可以加快扫读，但是所选、焦点和禁用等状态都应能凭别的线索判断。

## 适用边界

颜色和图标同时缺少可访问名称时线索仍不足。

## 打开对应实例

打开灰度检查并选择通过标签，核对不同业务状态是否同时显示图形与文字。

- [`principle/book-redundant-state/recommended`](examples/recommended/index.html)。打开灰度检查并选择通过标签，核对不同业务状态是否同时显示图形与文字。
- [`principle/book-redundant-state/avoid`](examples/avoid/index.html)。三个位置统一显示“状态”和相同圆点，只靠颜色区分。
- [`principle/book-redundant-state/comparison`](examples/comparison/index.html)。打开灰度检查并选择通过标签，核对不同业务状态是否同时显示图形与文字。 对照观察：三个位置统一显示“状态”和相同圆点，只靠颜色区分。

## 把验收条件带回业务

保持状态的形、标记或文字，在灰阶依然可分。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [ColorState](../../shared/quality-book/ColorState.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)
