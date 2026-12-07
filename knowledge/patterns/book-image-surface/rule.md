# 图上文字与稳定媒体框

文档改用另一张封面之后，原本稳定的图片框被竖图撑高，标题也刚好落在高亮区域。

## 模式如何工作

用图片区比例和裁切策略稳定布局，再为文字所在区域提供可读对比。切换图片时分别检查素材比例与局部最低对比，避免混成一个设置。

## 适用边界

无法稳定保证可读性则让文字脱离图片。

## 试出两种做法的差别

切换人物幻灯片并编辑当前字幕，比较横幅的画面高度。

- [`pattern/book-image-surface/recommended`](examples/recommended/index.html)。切换人物幻灯片并编辑当前字幕，比较横幅的画面高度。
- [`pattern/book-image-surface/avoid`](examples/avoid/index.html)。切图时画幅变高或变矮，字幕失去底衬。
- [`pattern/book-image-surface/comparison`](examples/comparison/index.html)。切换人物幻灯片并编辑当前字幕，比较横幅的画面高度。 对照观察：切图时画幅变高或变矮，字幕失去底衬。

## 这次在页面上核对什么

同屏同时暴露图片裁切和文字对比，分别切换输入。

## 相关规则与源码

[Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Media](../../shared/quality-book/Media.jsx)

## 来源

- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205

[原始记录与字段证据](references/sources.json)
