# 对账时，先让小数点站成一列

订金 1024.00，退差额 −25.60，尾款 89.50。单看任何一笔，数字都读得懂。放进同一栏，想核对最后两位时，整数部分的长短忽然重要起来：三笔钱的角分落在三条不同的竖线上，眼睛每往下一行都得横着找一次。

## 先改一个读数，再调换顺序

在“订金实收”里填 1023，表里会出现 −1.00。再按“应收（元）”排序，看看那一元差额跟谁走。它应留在订金所在行，因为实收是按单据 ID 登记的。到这里，计算和对象归属都有了可检查的答案；接下来才轮到金额排得好不好扫。

两版都把应收显示到两位小数。左对齐能让“订金”“退差额”从同一个位置起读，却会让金额的小数点随整数位数左右移动。推荐版把金额靠右，再请求字体使用等宽数字。右对齐管的是整串数字靠哪一边站；等宽数字管的是同一字体里 1 和 8 各占多宽。反例同时改变这两个设置，只看两边截图，无法把改善单独归给其中一项。

若要分辨各自的作用，可以在浏览器样式面板保持右对齐，只切换 font-variant-numeric，再换一个明确支持等宽数字的字体。用于金额的共同单位和小数位数也得留住。某一行如果突然改用万元，再漂亮的对齐也不会让两行金额变得可比。

## 动手比较

[`principle/book-readable-alignment/recommended`](examples/recommended/index.html) · [`principle/book-readable-alignment/avoid`](examples/avoid/index.html) · [`principle/book-readable-alignment/comparison`](examples/comparison/index.html)

## 相关规则与源码

[Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [按上下文决定标签密度](#/knowledge/principle/book-labels) · [表格扫描与比较](#/knowledge/quality-rule/book-table-scan)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126

[原始记录与字段证据](references/sources.json)
