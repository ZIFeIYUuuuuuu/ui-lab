# Image Contrast 图像文字

图像说明在编辑预览没问题，发布后不同作者的封面让字时亮时暗，无法承诺每张都看得清。

## 把规则落到组件

先预留文字放置安全区，再用遮罩或独立承载面稳定对比。实际替换明暗极端、主体偏移的素材逐个检查。裁切与字体对比独立调整。

## 适用边界

强遮罩会遮蔽主体，裁剪也可能丢失有效信息。

## 试出两种做法的差别

在画布上拖动题签或选择左下角，编辑文字后导出同一张画布为 PNG。

- [`recipe/book-image-contrast/recommended`](examples/recommended/index.html)。在画布上拖动题签或选择左下角，编辑文字后导出同一张画布为 PNG。
- [`recipe/book-image-contrast/avoid`](examples/avoid/index.html)。题签采用弱透明底衬。
- [`recipe/book-image-contrast/comparison`](examples/comparison/index.html)。在画布上拖动题签或选择左下角，编辑文字后导出同一张画布为 PNG。 对照观察：题签采用弱透明底衬。

## 这次在页面上核对什么

覆盖图上字在暗部、亮部和不定素材的可读性。

## 相关规则与源码

[统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Media](../../shared/quality-book/Media.jsx)

## 来源

- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156

[原始记录与字段证据](references/sources.json)
