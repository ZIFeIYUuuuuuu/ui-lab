# Drawer 视觉层次

Drawer 在亮主题中很明确，切到暗主题和小视口时，侧板前沿与页面合到一起，关闭入口也不在眼前。

## 把规则落到组件

保持遮罩、侧板与页面之间的接触关系。在窄屏处理内容滚动与关闭回退，给键盘路径保留焦点边界。

## 适用边界

强遮罩会切断参照，装饰重叠可能遮挡后台操作。

## 亲手复验

打开校对清单，在抽屉内切换暗色面板，滚动看到最后一项。验证底部保存与顶部说明不丢失。保存后重开，检查末项仍选中。把浏览器改到 390px 重复，看满宽时阴影和分区怎么变化。

- [`recipe/book-drawer-layering/recommended`](examples/recommended/index.html)。从边缘拉出或用键盘打开清单，选中后保存，再次打开核对。
- [`recipe/book-drawer-layering/avoid`](examples/avoid/index.html)。遮罩和投影不足以区分侧页与正文。
- [`recipe/book-drawer-layering/comparison`](examples/comparison/index.html)。从边缘拉出或用键盘打开清单，选中后保存，再次打开核对。 对照观察：遮罩和投影不足以区分侧页与正文。

Vaul 管理抽屉的激活、焦点与关闭；遮罩和表面颜色使用本示例的明暗 token。真实项目先用背景对和焦点回退验证层次。

## 相关规则与源码

[阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [相对高程](#/knowledge/pattern/book-elevation) · [重叠与前后层](#/knowledge/pattern/book-layered) · [高程和接触关系](#/knowledge/quality-rule/book-depth-scale) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width) · [悬浮抽屉](#/knowledge/pattern/floating-drawer)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)
