# Dialog 高程

保存窗口与页面背景用了相近表面，新出现时用户看不到主要操作范围，也容易以为还在列表上。

## 把规则落到组件

从背景遮罩、面板表面和投影建立分层，再用真实模态 primitive 处理焦点。深浅主题分别验证，对焦点顺序的检查不由阴影替代。

## 适用边界

遮罩会弱化上下文，大模糊在部分设备有成本。

## 试出两种做法的差别

从校样详情打开归档确认，再依次退层，核对焦点与投影。

- [`recipe/book-dialog-elevation/recommended`](examples/recommended/index.html)。从校样详情打开归档确认，再依次退层，核对焦点与投影。
- [`recipe/book-dialog-elevation/avoid`](examples/avoid/index.html)。两层窗口均缺少相对高程线索。
- [`recipe/book-dialog-elevation/comparison`](examples/comparison/index.html)。从校样详情打开归档确认，再依次退层，核对焦点与投影。 对照观察：两层窗口均缺少相对高程线索。

## 这次在页面上核对什么

两主题验证对话框与遮罩的分层和交互焦点。


## 相关规则与源码

[阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [按当前任务安排操作样式](#/knowledge/principle/book-action-semantics) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [相对高程](#/knowledge/pattern/book-elevation) · [高程和接触关系](#/knowledge/quality-rule/book-depth-scale) · [主要操作辨识](#/knowledge/quality-rule/book-action-weight) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/recipe--book-dialog-elevation/results.json)

## 来源

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186

[原始记录与字段证据](references/sources.json)
