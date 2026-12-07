# 六张纹样共用一盒颜色，够不够像一套？

给同一活动的六份稿件做识别纹样，可以先定一盒颜色。这里有深绿、灰绿、浅绿、暖黄和米白，每张都是 56 像素的方块，三张一排。即使把尺寸和颜色都定死，六张图仍然可能像从六本样本册里各剪了一张。

## 留着 312，看第二格和第五格

打开对照，让两边都用初始种子 312。先比较第一格。两侧交给同一个 Bauhaus 图形生成器的名字都是“312:0”，这一格提供了一个共同起点。

把视线移向后面五格。推荐侧一直用同一套构图方法，矩形、圆和线反复出现，每格传进去的名字换了末尾的序号。反例沿用相同的六个名字和调色板，却逐格换生成器。第二格用了 Beam，第五格用了 Pixel。后者用小方块铺图；即便认得相同的绿色，也能看出组织画面的手法已经换了。

## 哪些变化值得留下

把种子改成 876，再改回 312。能找回喜欢的一组，对制作很有用，但两边都能重放。决定系列面貌的是另一项选择：六张画面之间，究竟允许哪些东西变？

如果六张要贴在同一刊物的连续六期上，我会选左边，让读者先认出刊物，再分辨期次。如果它们是六个工作坊的入口，各自介绍一种图形工艺，右边的跳跃反而有用途。先决定这些方块要把人带向同一家刊物，还是带向六种不同的手艺，再决定要把哪一项变化交给种子。

## 动手比较

- [`principle/map-wxad-generative-6/recommended`](examples/recommended/index.html)
- [`principle/map-wxad-generative-6/avoid`](examples/avoid/index.html)
- [`principle/map-wxad-generative-6/comparison`](examples/comparison/index.html)

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-generative-6/results.json)

## 来源

- Aragakey. · 用代码生成艺术，是一种正向的过程 · [原文位置](https://wxad.design/abc/generative#%E7%94%A8%E4%BB%A3%E7%A0%81%E7%94%9F%E6%88%90%E8%89%BA%E6%9C%AF%EF%BC%8C%E6%98%AF%E4%B8%80%E7%A7%8D%E6%AD%A3%E5%90%91%E7%9A%84%E8%BF%87%E7%A8%8B)

[原始记录与字段证据](references/sources.json)
