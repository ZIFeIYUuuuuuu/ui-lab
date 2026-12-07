# 鼠标穿过工具之间的空隙，提示要关吗？

把鼠标停在“原寸”，等说明出现，然后缓慢移向“放大”。中间有一小段空白。对于第一个按钮，指针已经离开；对于正沿工具栏寻找功能的人，这次浏览显然还在继续。提示在哪个时刻消失，取决于我们以谁为单位理解这次移动。

## 同一段路走两次

先贴着相邻按钮横移，再把指针垂直移出整排工具并停下。第一条路的目的地只隔着一个间隙，读者需要尽快读到新工具的名字。第二条路结束后，旧说明该让出版面。简单地把每个按钮的关闭延迟都拉长，会把上一项的解释也带到下一项旁边。

推荐侧给“原寸”“放大”“适配”分配同一个 tooltip 标识。一个提示框依次读取当前按钮的文字，离开锚点后给了 160 毫秒的关闭宽限。指针短暂经过空白时有机会接到下一个目标，真正离开后也能收起。反例为三个按钮各建一层，把关闭延迟设为零。它适合拿来观察两个动作叠在一起的结果：旧层退出，新层接手。这组对照同时改了层数和延迟，不能单凭一次闪烁给其中一项算功劳。

## 第一次等多久，是另一个问题

试着用 Tab 穿过这几个按钮，再按 Escape。鼠标的空隙消失了，提示文字仍要跟着焦点更新。另一个常见诉求是“第一次停久一点才提示，连续看下一项时立即显示”，那要处理的是打开时机。这里的 160 毫秒只花在离开之后。把这个数填进首次出现的延迟，调的就是完全不同的一段时间。

## 动手比较

- [`pattern/map-wxad-springen-16/recommended`](examples/recommended/index.html)
- [`pattern/map-wxad-springen-16/avoid`](examples/avoid/index.html)
- [`pattern/map-wxad-springen-16/comparison`](examples/comparison/index.html)

## 相关规则与源码

[相邻工具提示首次延迟、后续立即](#/knowledge/interaction/map-emil-7-practical-animation-tips-4)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [TooltipExperiments](../../shared/quality-motion/TooltipExperiments.jsx)

## 来源

- Aragakey. · 工具提示 Tooltip · [原文位置](https://wxad.design/abc/springen#%E5%B7%A5%E5%85%B7%E6%8F%90%E7%A4%BA-tooltip)

[原始记录与字段证据](references/sources.json)
