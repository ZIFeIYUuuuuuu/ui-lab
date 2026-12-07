# 用接近交付的图像设计

拿一张临时图库占位图定下构图，等真实封面交付才发现主体偏右，标题刚好压在人脸上。

## 迁移前先弄清它解决什么

尽早放入接近交付的长宽比、光线和真实主体。需要支持可替换素材时，留安全区域和可控焦点。最后试最难处理的图片，而不是只验证代表图。

## 适用边界

无图即可理解的任务不必添加装饰照片。

## 打开对应实例

先确认一次封面构图。推荐初始即可看到实际照片。反例初始只有占位，确认后按「试放实际交付图」才看到构图受主体位置限制。两侧都可以上传真实图片并调焦点。

- [`principle/book-photo-quality/recommended`](examples/recommended/index.html)。导入真实照片，分别拖动裁切选区和尺寸柄，确认使用的照片范围。
- [`principle/book-photo-quality/avoid`](examples/avoid/index.html)。开始时只有占位块，允许在放入照片之前确认构图。
- [`principle/book-photo-quality/comparison`](examples/comparison/index.html)。导入真实照片，分别拖动裁切选区和尺寸柄，确认使用的照片范围。 对照观察：开始时只有占位块，允许在放入照片之前确认构图。

## 把验收条件带回业务

替换成近交付尺寸、主体位置与质感的图，再检验构图决定。


## 相关规则与源码

[统一文字背后的局部对比](#/knowledge/principle/book-image-contrast) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop) · [Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-photo-quality/results.json)

## 来源

- Adam Wathan & Steve Schoger · 使用好照片 · 印刷页 174 · local-book:refactoring-ui-book#page=189

[原始记录与字段证据](references/sources.json)
