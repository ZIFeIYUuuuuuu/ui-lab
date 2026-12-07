# 高程和接触关系

对话框看起来悬浮，输入框的内侧阴影也很深，结果很难判断真正的接触边界。

## 在实际页面上怎么判断

把相邻表面当参照，查看接触阴影的位置及扩散范围是否匹配真实高差。两主题分别检查，必要时观察覆盖处的边界。

## 适用边界

不能一律要求五级或依据阴影判断层栈正确。

## 在样例中找这条线索

沿承托面、卡片、悬浮命令选择父子层，核对当前表面的实际投影。

- [`quality-rule/book-depth-scale/recommended`](examples/recommended/index.html)。沿承托面、卡片、悬浮命令选择父子层，核对当前表面的实际投影。
- [`quality-rule/book-depth-scale/avoid`](examples/avoid/index.html)。所有层均失去区别高程的投影。
- [`quality-rule/book-depth-scale/comparison`](examples/comparison/index.html)。沿承托面、卡片、悬浮命令选择父子层，核对当前表面的实际投影。 对照观察：所有层均失去区别高程的投影。

## 迁移后的复验

对照不同层级的接触影和扩散范围，用相邻对象验证。

## 相关规则与源码

[Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186

[原始记录与字段证据](references/sources.json)
