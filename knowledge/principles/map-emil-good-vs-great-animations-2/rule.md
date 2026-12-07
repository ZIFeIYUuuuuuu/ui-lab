# 浮层从真实触发位置生长

同一个筛选面板从上下两个按钮打开，缩放却都从正中开始，面板和刚按下的位置没有联系。

## 迁移前先弄清它解决什么

等定位结果出来后，把触发元素的实际坐标映射到面板自己的坐标系，再设置缩放原点。翻转和侧向偏移之后复算一次，边缘位置往往比正中位置更容易暴露误差。

## 适用边界

远程触发、无固定锚点或边界翻转需要回退。

## 在样例中找这条线索

从左右两个批注入口悬停打开卡片，比较展开原点。

- [`principle/map-emil-good-vs-great-animations-2/recommended`](examples/recommended/index.html)。从左右两个批注入口悬停打开卡片，比较展开原点。
- [`principle/map-emil-good-vs-great-animations-2/avoid`](examples/avoid/index.html)。两个触发器都使用远离触点的底部原点。
- [`principle/map-emil-good-vs-great-animations-2/comparison`](examples/comparison/index.html)。从左右两个批注入口悬停打开卡片，比较展开原点。 对照观察：两个触发器都使用远离触点的底部原点。

## 迁移后的复验

原点以实际落点计算，测试两侧和边缘翻转。

## 相关规则与源码

[自适应锚定弹层](#/knowledge/pattern/adaptive-popover) · [从触发位置展开对话框](#/knowledge/interaction/dialog-click-origin) · [切换顶级导航时保留浮层外壳](#/knowledge/principle/map-wxad-functional-motion-3) · [浮层避让容器边界](#/knowledge/principle/map-wxad-spross-4) · [保留触发上下文的确认对话框](#/knowledge/recipe/contextual-dialog)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-emil-good-vs-great-animations-2/results.json)

## 来源

- Emil Kowalski · Origin-aware animations · [原文位置](https://emilkowal.ski/ui/good-vs-great-animations#origin-aware-animations)

[原始记录与字段证据](references/sources.json)
