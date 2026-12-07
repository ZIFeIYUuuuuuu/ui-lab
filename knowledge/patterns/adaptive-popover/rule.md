# 名单还在原地，打开它的按钮搬走了

在左边点「打开项目名单」，记住菜单顶边和按钮底边的关系。关掉名单，勾选「将席位移到右侧」，再开一次。名单里依旧是编辑、印务、工艺三行，值得看的是这一次它出现在哪里。

## 一个坐标可以碰巧对一次

固定坐标很有吸引力。画面尺寸已知时，量一次位置，填上 top 和 left 就能交差。反例把位置写成距视口顶端 145、左边 80 像素。挪走按钮后数字仍然有效，气泡也完整可读，只是它停在了一个已经没有入口的位置。换回左侧再观察，会发现第一眼看上去接近，也可能只是巧合。

推荐示例在点击时留下按钮元素，把它交给 Popover 作锚点。库可以从按钮当前的矩形找到下边缘。试着在右侧打开名单，再收窄窗口。靠近边界时，面板为了待在可见区域内，左角未必还能恰好对齐按钮左角；只要仍能辨认它从哪个按钮展开，这种偏移是有用的。

## “没跟上”和“少了一截”要分开查

如果一个名单跟着按钮移动，却有几行像被刀切掉，先找在哪一条容器边缘开始截断。把面板移出裁切容器可能有用，但随之要解决它如何继续跟随原按钮。反过来，如果三行名单都在，只是远离按钮，先看定位依据是不是已经过期。这一对示例隔离的是后一个问题。要决定另一种容器里该不该翻转、该不该内部滚动，还得把名单放进那个容器再试。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `pattern/adaptive-popover/recommended`
- [反例](examples/avoid/index.html) · `pattern/adaptive-popover/avoid`
- [对照实验](examples/comparison/index.html) · `pattern/adaptive-popover/comparison`

## 来源与延伸阅读

[Component.jsx](implementation/Component.jsx) · [styles.css](implementation/styles.css) · [迁移用法](implementation/usage-example.jsx) · [Aragakey. · 自动内滚动跟随](https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E5%86%85%E6%BB%9A%E5%8A%A8%E8%B7%9F%E9%9A%8F) · [Aragakey. · 自动翻转与偏移](https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E7%BF%BB%E8%BD%AC%E4%B8%8E%E5%81%8F%E7%A7%BB) · [Aragakey. · 自适应高度](https://wxad.design/abc/spross#%E8%87%AA%E9%80%82%E5%BA%94%E9%AB%98%E5%BA%A6) · [sources.json](references/sources.json)
