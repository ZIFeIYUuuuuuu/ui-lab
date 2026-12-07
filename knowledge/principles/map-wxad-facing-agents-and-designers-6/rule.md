# 版面翻了个面，那条批注还指着标题吗？

页面上从左到右是标题、正文、落款。走查时说“最左边那块层级不够”，当下足够清楚。退出走查，点一下「重排对象」，落款和标题换了边。把刚才那句话念一遍，已经是在批评另一个对象了。

## 读气泡时也看底下照亮了谁

先按原顺序走查。到“正文注记”这一步，气泡里写着核对行宽与小字号信息。推荐实现按“正文”找到对应的节点，反例则把所有步骤都交给标题节点。第一页恰好都能对上；到了第二页，反例里的文字已经在说正文，框住的还是标题。只校对气泡文案会漏掉这个错误。

再退出、重排、重新开始。步骤仍按标题、正文、落款排列，画面上的对象顺序已经反过来了。推荐实现用各自的名称登记节点，Tour 在显示某一步时才向这张表取目标。因此第一条“标题注记”应当跟到另一侧。反例也跟得到标题，问题在于它连落款的意见都往标题上送。固定绑定一个对象、按屏幕方位描述对象，这两种错法在第一屏上都可能显得准确。

## 留给接手人的一句话

一张静态图上，写“最左边”未必有害。会排序、会折叠、还能切换版本的页面，批注至少得留下对象标识、触发状态和希望别人检查的现象。正式业务里若有两张都叫“标题”的卡片，还得用稳定的数据 ID 来区分。这个演示只有三个名称各异的对象；遇到目标已删除的情况，更诚实的呈现是保留意见并提示对象已失效，让人重新关联。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `principle/map-wxad-facing-agents-and-designers-6/recommended`
- [反例](examples/avoid/index.html) · `principle/map-wxad-facing-agents-and-designers-6/avoid`
- [对照实验](examples/comparison/index.html) · `principle/map-wxad-facing-agents-and-designers-6/comparison`

## 来源与延伸阅读

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx) · [原文位置](https://wxad.design/abc/facing-agents-and-designers#%E8%AE%A8%E8%AE%BA%E4%B8%8E%E8%B5%B0%E6%9F%A5) · [原始记录与字段证据](references/sources.json)
