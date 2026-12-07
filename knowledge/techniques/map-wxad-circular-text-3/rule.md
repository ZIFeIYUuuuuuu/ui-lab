# 把 W 和 i 排在同一段弧上

看环形字样时，我会先找最宽和最窄的两个字。W 占去一大块，i 只是一根细线。假如把圆弧分成一样大的格，每格中央放一个字，字心之间可以等距，两边露出来的空白却一会儿宽、一会儿窄。点号尤其容易把这个破绽显出来。这是原文从逐字旋转走向按字宽排布的起点。

## 本地这个例子故意改坏了另一件事

把标题换成“WiWi”，在推荐和反例中选择同一种字体。推荐页让 SVG 沿椭圆路径排字，保留字体自己的宽度。反例也使用这条路径，却要求整串字占满 180 个单位，并允许同时调整间隔和字形。短短四个字也得把这段路填满。看看 W 的两条斜边和 i 的竖笔，再给标题多加几组 Wi：路径还在原处，被摊到每个字头上的长度已经变了。

接下来把 Georgia 换成 monospace，再换回去。观察同一个标题的终点，再看单个字的形状。终点一定要落在同一位置和字形一定要保持原貌，有时无法同时满足。一句“字距不对”会把逐字等角产生的不均，以及强制总长产生的变形，含混地归成一个问题。

## 哪个尺寸真的不能动？

品牌字标若确实要围出固定形状，可以重新安排弧段、字号或字间空隙，再放入真实名称逐个看。允许用户自由改标题的工具，则应先试很短的缩写和很长的名称。这里的推荐实现能让排版引擎沿路径安排字形，路径本身仍然有限。它不会替设计者决定长到放不下时应改字号、缩短文字，还是换一种构图。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `technique/map-wxad-circular-text-3/recommended`
- [反例](examples/avoid/index.html) · `technique/map-wxad-circular-text-3/avoid`
- [对照实验](examples/comparison/index.html) · `technique/map-wxad-circular-text-3/comparison`

## 来源与延伸阅读

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/technique--map-wxad-circular-text-3/results.json) · [原文位置](https://wxad.design/abc/circular-text#%E6%9C%80%E7%BB%88%E5%AE%9E%E7%8E%B0) · [原始记录与字段证据](references/sources.json)
