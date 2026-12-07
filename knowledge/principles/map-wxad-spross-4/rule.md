# 浮层避让容器边界

项目名单贴近侧栏底边打开，屏幕还有空间，却被一个内部滚动容器切掉了几行。

## 迁移前先弄清它解决什么

分开确定裁切边界和视口边界。使用碰撞感知定位，并从实际落点计算方向和箭头。内容可能变长，所以打开后还要随滚动和尺寸变化重新定位。

## 适用边界

浮层切侧时若运动强调过强会显得跳动，复杂容器需真实测试。

## 亲手复验

在「锚点位置」选右下，展开添加标签。观察菜单向上翻转，选择标签或用 Escape 回到按钮。改到左上复验向下落点。反例在右下保持固定方向，按钮会被容器裁掉。

- [`principle/map-wxad-spross-4/recommended`](examples/recommended/index.html)。把触发器移到右下角再打开菜单，观察标签列表能否避开容器边界。
- [`principle/map-wxad-spross-4/avoid`](examples/avoid/index.html)。取消自动避让，边缘处的菜单被裁切。
- [`principle/map-wxad-spross-4/comparison`](examples/comparison/index.html)。把触发器移到右下角再打开菜单，观察标签列表能否避开容器边界。 对照观察：取消自动避让，边缘处的菜单被裁切。

Floating UI 同时计算 flip、shift、arrow。在本例中将左上与右下视为同一个容器的边界，内层面板的 transform-origin 跟随箭头。

## 相关规则与源码

[自适应锚定弹层](#/knowledge/pattern/adaptive-popover) · [从触发位置展开对话框](#/knowledge/interaction/dialog-click-origin) · [切换顶级导航时保留浮层外壳](#/knowledge/principle/map-wxad-functional-motion-3) · [浮层从真实触发位置生长](#/knowledge/principle/map-emil-good-vs-great-animations-2) · [保留触发上下文的确认对话框](#/knowledge/recipe/contextual-dialog)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Aragakey. · 自动翻转与偏移 · [原文位置](https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E7%BF%BB%E8%BD%AC%E4%B8%8E%E5%81%8F%E7%A7%BB)

[原始记录与字段证据](references/sources.json)
