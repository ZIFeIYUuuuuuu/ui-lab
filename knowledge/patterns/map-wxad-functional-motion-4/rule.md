# 两个价格越来越近，标签该剩几个？

零售价格尺起初选中 38 元到 65 元。两个数字各自站在手柄上面，抬眼就能找到要调整的那一端。试着捏住左手柄，一点点往右推。手柄还隔着一小段距离，金额后面的“元”已经要撞上另一个数字了。

## 先让字碰一次

在对照页里，两把尺用了同一个范围组件，单位、刻度和初始值也一样。反例给两个标签强制设了可见，并藏起组件准备好的合并标签。把左手柄推近上限，看一眼它正上方，试着读出上下限，再到尺子下方的文字核对。数字密集的那一小段，正是两个独立标签最难读的时候。

推荐侧保留 ionRangeSlider 自己的排法。它量两块标签的宽度，算出各自在轨道上占的地方。空间够时，各自跟着自己的手柄走；空间挤在一起时，两端共用一条范围提示。继续拖动，下方仍然按“下限–上限”更新，价格范围没有因此变成一个单值。

再推一点，让两端都停在 65。此时区间已经收成一个价格。在桌面示例里，上方只留一个“65元”，下方读数仍是“65–65 元”；反例则把两个“65元”画在同一处。挨得很近和完全相等，读者要读出的信息也不同。

## 为什么不约定相差五元就合并？

想象把同一把尺从宽面板挪到窄侧栏。两个价格一分没变，中间能容下的文字却少了。把“元”改成一个较长的单位，也会遇到同样的问题。合并的条件应该跟着文字实际占用的空间走。最后把手柄拉开再试一次：有地方给两端各自标价时，那一眼就能找准手柄的便利，仍然值得还给读者。

## 动手比较

- [`pattern/map-wxad-functional-motion-4/recommended`](examples/recommended/index.html)
- [`pattern/map-wxad-functional-motion-4/avoid`](examples/avoid/index.html)
- [`pattern/map-wxad-functional-motion-4/comparison`](examples/comparison/index.html)

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/pattern--map-wxad-functional-motion-4/results.json)

## 来源

- Aragakey. · 状态合并：Slider · [原文位置](https://wxad.design/abc/functional-motion#%E7%8A%B6%E6%80%81%E5%90%88%E5%B9%B6%EF%BC%9Aslider)

[原始记录与字段证据](references/sources.json)
