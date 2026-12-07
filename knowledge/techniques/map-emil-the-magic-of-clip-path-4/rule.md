# 拉开校样对照线，为什么肖像的轮廓断了？

这张印刷校样在同一张人像上应用了灰度和较强的对比。把分界线慢慢移过脸部，选一段有明暗交界的轮廓，盯着它被线扫过的瞬间。如果两侧只是印刷处理不同，深浅可以跳一下，轮廓应当在同一个地方接上。

## 数字都是 50%，图却没对齐

这里的两层图来自同一个文件，高度同为 160 像素，也都用 cover 填满。推荐侧把两张图的纵向裁切位置都放在 35%。对照侧把灰度图的纵向裁切改到了 80%，原片仍在 35%。这时即便放开滑块，分界线也把两段不同高度的肖像拼在了一起。移动滑块只是把错位暴露在不同部位。

在 420 像素宽的示例里可以算出这个差距。原片为 512 × 600，铺满宽度后高度约为 492，框内只容得下 160。上下多出的约 332 像素里，35% 与 80% 两个取景位置相距约 149 像素。滑块下方显示的“50%”只告诉你一半画框露出来了；它对这 149 像素的偏移一无所知。

## 哪种变化可以留给分界线

做印刷前后对照时，先让两边的比例、取景位置和容器尺寸相同，再让滑块揭开色调变化。实际验收可以拖动，也可以聚焦滑块后按方向键，让线一点点经过眼睛、衣领之类容易辨认的边缘。若编辑本来就在比较两种裁切方式，图像的位置变化当然值得展示，只需把任务写成“选构图”。否则读者以为自己在挑印刷效果，实际挑中的可能只是更合适的取景。

## 动手比较

- [`technique/map-emil-the-magic-of-clip-path-4/recommended`](examples/recommended/index.html)
- [`technique/map-emil-the-magic-of-clip-path-4/avoid`](examples/avoid/index.html)
- [`technique/map-emil-the-magic-of-clip-path-4/comparison`](examples/comparison/index.html)

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/technique--map-emil-the-magic-of-clip-path-4/results.json)

## 来源

- Emil Kowalski · Comparison Sliders · [原文位置](https://emilkowal.ski/ui/the-magic-of-clip-path#comparison-sliders)

[原始记录与字段证据](references/sources.json)
