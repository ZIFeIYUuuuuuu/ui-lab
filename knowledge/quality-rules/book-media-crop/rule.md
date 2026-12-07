# 图片比例与最差局部对比

检查图卡时用了三张主体居中的图，真实素材上传后主体被裁掉，标题也落到最亮处。

## 在实际页面上怎么判断

用极端纵横比和不同亮暗分布分别压测。裁切看主体是否仍可读，对比看文字下方最不利区域。对照图选取相同文案及位置，便于归因。

## 适用边界

产品本身依赖完整图像时采用保留比例方案。

## 试出两种做法的差别

拖动采样带改变焦点，切换裁切比例并读取真实图像的最差对比。

- [`quality-rule/book-media-crop/recommended`](examples/recommended/index.html)。拖动采样带改变焦点，切换裁切比例并读取真实图像的最差对比。
- [`quality-rule/book-media-crop/avoid`](examples/avoid/index.html)。文字底衬过薄，最亮局部的对比不足。
- [`quality-rule/book-media-crop/comparison`](examples/comparison/index.html)。拖动采样带改变焦点，切换裁切比例并读取真实图像的最差对比。 对照观察：文字底衬过薄，最亮局部的对比不足。

## 这次在页面上核对什么

同时试极端比率和最差局部光照，分别记录裁切与对比。

## 相关规则与源码

[Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Media](../../shared/quality-book/Media.jsx)

## 来源

- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205

[原始记录与字段证据](references/sources.json)
