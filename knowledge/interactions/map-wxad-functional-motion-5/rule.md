# 页签按下去了，正文要不要立刻换？

在“封面”和“正文”之间随便点一下，两种写法看上去都够快。要看出区别，可以故意点一次没点完的：从封面开始，按住“正文”，把鼠标移出控件，再松手。

## 把这次点击停在半途

先别松手，看下面的稿件。推荐侧仍然显示“冬季印刷 · 书封”。反例在按下时已经翻到“第一章 · 排版校样”。两边的差别只藏在这一小段时间里。我在桌面 Chrome 里把指针移到控件外松开，两边最后都显示封面。只检查最终的“当前预览”，就会放过反例中途翻过的那一页。

反例在按钮的 pointerdown 上直接改了预览页。这个事件确实知道手指碰到了哪个目标，却还不知道人会在哪里放手。推荐侧把这个时刻留给控件表现按压，页面订阅 Ionic 分段选择器的选项变更。正常点完一次，正文照样会出现。

## 如果按下时真的要预览

有些校样工具会让人按住看原图、松手回到改稿。那里的临时画面本身就是功能，可以在按下时出现，而且应该在松手时恢复。页签给出的承诺不同：下面的文字代表当前选中的页。把短暂的接触写进这个选择，就会让正在取消的人先看见一次内容切换。验收时留意手指还没抬起的那一帧，和放开后一样重要。

## 动手比较

- [`interaction/map-wxad-functional-motion-5/recommended`](examples/recommended/index.html)
- [`interaction/map-wxad-functional-motion-5/avoid`](examples/avoid/index.html)
- [`interaction/map-wxad-functional-motion-5/comparison`](examples/comparison/index.html)

## 相关规则与源码

[投票粒子与计数要有因果关系](#/knowledge/interaction/map-wxad-likes-3) · [按下即时响应，业务结果另行反馈](#/knowledge/interaction/map-emil-7-practical-animation-tips-2)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-functional-motion-5--recommended.webm)

## 来源

- Aragakey. · 细致的交互反馈：Checkbox / Switch · [原文位置](https://wxad.design/abc/functional-motion#%E7%BB%86%E8%87%B4%E7%9A%84%E4%BA%A4%E4%BA%92%E5%8F%8D%E9%A6%88%EF%BC%9Acheckbox-%2F-switch)

[原始记录与字段证据](references/sources.json)
