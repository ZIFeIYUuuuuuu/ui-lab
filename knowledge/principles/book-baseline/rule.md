# “10.85”和“万元”，该对齐哪一条线？

“首批装订报价”里放着 108500 元。把单位切成万元，小数点移了位置，报价缩成 10.85，大数字旁边却多贴了一个“万”字。此时盯住 5 和“万”的交界处。你的眼睛是在读同一个金额，还是读完数字，又把视线抬起来接单位？

## 一个很合理的居中

要让小东西待在大东西旁边，垂直居中是很自然的第一步。示例把数字排成 38 像素，单位只有 13 像素。反例给行内单位设了 vertical-align: middle，于是单位被提到大字的中部附近。排版引擎确实按这个要求办了事；问题出在数字和单位原本要连读。

换到推荐版，单位取 baseline。大小字各自保留字形和行高，把用于排字的基线接起来。观察时不用拿尺子量两个字外框的底边；不同字形的墨迹本来就可能伸出或缩进基线。把两边都切回元，再换到万元，注意单位和最后一位数字能不能合起来读成一个数。

同样大的数字旁边若放的是“查看报价说明”的图标，任务就变了。图标有自己的轮廓和点击区域，用图形中心与整行配平可能更自然。基线解决的是这一行文字怎么接着读，不能替每一种并排物件决定位置。

## 动手比较

[`principle/book-baseline/recommended`](examples/recommended/index.html) · [`principle/book-baseline/avoid`](examples/avoid/index.html) · [`principle/book-baseline/comparison`](examples/comparison/index.html)

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116

[原始记录与字段证据](references/sources.json)
