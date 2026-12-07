# 按目标展示尺寸选图标和截图

一个为 48 像素绘制的图标压到 16 像素后仍保留全部细节，轮廓容易糊成团。

## 迁移前先弄清它解决什么

直接按最终显示尺寸和像素密度审查。小尺寸优先轮廓和主要语义。截图若继续缩放，应去掉看不清而且不需要的周边信息。

## 适用边界

不得用放大矢量无损来代替视觉检查。

## 在样例中找这条线索

改变目标尺寸，放大细看，再还原到交付尺寸。

- [`principle/book-asset-size/recommended`](examples/recommended/index.html)。改变目标尺寸，放大细看，再还原到交付尺寸。
- [`principle/book-asset-size/avoid`](examples/avoid/index.html)。始终使用固定宽图预览。
- [`principle/book-asset-size/comparison`](examples/comparison/index.html)。改变目标尺寸，放大细看，再还原到交付尺寸。 对照观察：始终使用固定宽图预览。

## 迁移后的复验

按实际最终展示尺寸检查细节，不照原始素材尺寸。


## 相关规则与源码

[统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop) · [Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-asset-size/results.json)

## 来源

- Adam Wathan & Steve Schoger · 万物皆有预定尺寸 · 印刷页 181 · local-book:refactoring-ui-book#page=197
- Adam Wathan & Steve Schoger · 万物皆有预定尺寸 · 印刷页 182 · local-book:refactoring-ui-book#page=198

[原始记录与字段证据](references/sources.json)
