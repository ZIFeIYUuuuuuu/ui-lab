# 用固定比例和裁切管理不确定图片

用户上传横图和竖图后，卡片列表忽高忽低，图片挤压标题，主体有时被直接截掉。

## 迁移前先弄清它解决什么

用固定比例稳定视觉框架，再根据内容设裁切与焦点位置。说明何时用填充、裁切或完整显示。用不同比例和主体位置的真实素材复验。

## 适用边界

不能切掉决定内容意义的主体或文本。

## 打开对应实例

上传横图或竖图，在裁切器中平移、缩放并切换比例。

- [`principle/book-user-media/recommended`](examples/recommended/index.html)。上传横图或竖图，在裁切器中平移、缩放并切换比例。
- [`principle/book-user-media/avoid`](examples/avoid/index.html)。选择不同画幅仍强制使用单一比例。
- [`principle/book-user-media/comparison`](examples/comparison/index.html)。上传横图或竖图，在裁切器中平移、缩放并切换比例。 对照观察：选择不同画幅仍强制使用单一比例。

## 把验收条件带回业务

展示宽高比不同的用户素材，分别检查容器和主体裁切。

## 相关规则与源码

[Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Media](../../shared/quality-book/Media.jsx)

## 来源

- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205

[原始记录与字段证据](references/sources.json)
