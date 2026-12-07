# 切换顶级导航时保留浮层外壳

鼠标沿着一级菜单横移，每一个浮层都先关再开，用户会反复看到一块变暗又亮起的空白。

## 迁移前先弄清它解决什么

保持浮层外壳的挂载状态，用当前顶级项决定内容和位置。整个组退出时再关闭。切换过程中跟随键盘焦点更新内容，不把各项的焦点顺序耦合到入场动画。

## 适用边界

复用浮层要求正确替换读屏内容和焦点归属。

## 在样例中找这条线索

在文档、工具、团队之间切换，检查菜单面板外壳是否延续。

- [`principle/map-wxad-functional-motion-3/recommended`](examples/recommended/index.html)。在文档、工具、团队之间切换，检查菜单面板外壳是否延续。
- [`principle/map-wxad-functional-motion-3/avoid`](examples/avoid/index.html)。切换栏目时重建外壳。
- [`principle/map-wxad-functional-motion-3/comparison`](examples/comparison/index.html)。在文档、工具、团队之间切换，检查菜单面板外壳是否延续。 对照观察：切换栏目时重建外壳。

## 迁移后的复验

切换一级导航只更新浮层内部，焦点和 Esc 仍有明确归属。

## 相关规则与源码

[自适应锚定弹层](#/knowledge/pattern/adaptive-popover) · [从触发位置展开对话框](#/knowledge/interaction/dialog-click-origin) · [浮层避让容器边界](#/knowledge/principle/map-wxad-spross-4) · [浮层从真实触发位置生长](#/knowledge/principle/map-emil-good-vs-great-animations-2) · [保留触发上下文的确认对话框](#/knowledge/recipe/contextual-dialog)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-functional-motion-3/results.json)

## 来源

- Aragakey. · 优雅的下拉导航：NavigationMenu · [原文位置](https://wxad.design/abc/functional-motion#%E4%BC%98%E9%9B%85%E7%9A%84%E4%B8%8B%E6%8B%89%E5%AF%BC%E8%88%AA%EF%BC%9Anavigationmenu)

[原始记录与字段证据](references/sources.json)
