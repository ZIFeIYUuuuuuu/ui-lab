# 保留触发上下文的确认对话框

在第二行点删除，弹出的确认对话框只问“确定吗”，用户不敢确定它指的是哪一行。

## 把规则落到组件

从触发处取得对象 ID 与显示名，并把对象语境贯穿标题、结果和取消。关闭后回到原入口，入口被移除时焦点移到相邻可用项。

## 适用边界

低频打开可用轻量展开。频繁出现时优先即时呈现。

## 在样例中找这条线索

从第二份稿件归档，查看对象名称再确认。

- [`recipe/contextual-dialog/recommended`](examples/recommended/index.html)。从第二份稿件归档，查看对象名称再确认。
- [`recipe/contextual-dialog/avoid`](examples/avoid/index.html)。确认提示丢失上下文且可能归档另一份稿件。
- [`recipe/contextual-dialog/comparison`](examples/comparison/index.html)。从第二份稿件归档，查看对象名称再确认。 对照观察：确认提示丢失上下文且可能归档另一份稿件。

## 迁移后的复验

确认不同条目应显示正确对象，取消回原触发处。

## 相关规则与源码

[操作的视觉层级](#/knowledge/principle/action-hierarchy) · [动效服务任务](#/knowledge/principle/functional-motion) · [高频入口减少过渡](#/knowledge/principle/frequent-actions) · [从触发位置展开对话框](#/knowledge/interaction/dialog-click-origin) · [用 Dialog Primitive 管理焦点](#/knowledge/technique/dialog-primitive-focus) · [自适应锚定弹层](#/knowledge/pattern/adaptive-popover) · [切换顶级导航时保留浮层外壳](#/knowledge/principle/map-wxad-functional-motion-3) · [浮层避让容器边界](#/knowledge/principle/map-wxad-spross-4)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/recipe--contextual-dialog/results.json)

## 来源

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Aragakey. · 价值一：服务功能 · [原文位置](https://wxad.design/abc/functional-motion#%E4%BB%B7%E5%80%BC%E4%B8%80%EF%BC%9A%E6%9C%8D%E5%8A%A1%E5%8A%9F%E8%83%BD)
- Emil Kowalski · Frequency of use · [原文位置](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use)
- Aragakey. · 点击来源放大 · [原文位置](https://wxad.design/abc/spross#%E7%82%B9%E5%87%BB%E6%9D%A5%E6%BA%90%E6%94%BE%E5%A4%A7)
- Emil Kowalski · Anatomy · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#anatomy)

[原始记录与字段证据](references/sources.json)
