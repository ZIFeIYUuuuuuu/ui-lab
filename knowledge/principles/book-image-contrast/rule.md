# 照片足够暗，为什么还有几个白字看不清？

先把目光放在照片左下角的「Grace Hopper」。拖动照片，题签还停在原处。字的颜色、大小、位置都没变，变的是每一笔下面那一小块照片。要替这张封面选字色，我会先看最难读的那个字。

## 让照片经过同一行字

打开反例，沿一个方向慢慢拖。遇到浅色细节时停一下，再往回拖一点。看清整个人像很容易，要读出姓名却需要连续分辨每一个字母。即使大部分字落在深色区域，压在亮处的那几笔也足以打断阅读。

推荐版给题签垫了一小块深绿黑色的半透明底。照片仍然可以移动，但经过字背后的亮部先透过这块底色，变化的幅度就小了。示例把两种处理放在同一张照片上，便于把注意力留给字。画面下方的百分数记录裁切焦点；要给可访问性下定量结论，还需要测量实际前景与合成背景。

## 值得为几个字压暗整张照片吗？

给整张照片覆黑也有好处，标题移到哪儿都能沿用同一层处理。代价是人物脸上的亮部也会一起暗下去。这个档案示例只在一个固定角落显示姓名，我更愿意把那一点遮挡花在确实需要读字的位置。

如果编辑把题签正好放到了人物的眼睛上，再加深底色只会盖住更多内容。此时值得改的是构图：给姓名留一个独立的位置，或者换一个裁切。选底衬之前，先确认这块地方是否适合放字。

## 动手比较

- [`principle/book-image-contrast/recommended`](examples/recommended/index.html)
- [`principle/book-image-contrast/avoid`](examples/avoid/index.html)
- [`principle/book-image-contrast/comparison`](examples/comparison/index.html)

## 相关规则与源码

[Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [用接近交付的图像设计](#/knowledge/principle/book-photo-quality) · [按目标展示尺寸选图标和截图](#/knowledge/principle/book-asset-size) · [用固定比例和裁切管理不确定图片](#/knowledge/principle/book-user-media) · [图上文字与稳定媒体框](#/knowledge/pattern/book-image-surface) · [图片比例与最差局部对比](#/knowledge/quality-rule/book-media-crop)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)
