# 为什么把阴影加深，纸张底下反而像多了一道黑边？

“松纹发行图”刚打开时，已叠加一层接触阴影。先看纸张下缘那一道窄暗线，再在“可用阴影”里选中“扩散阴影”，把它移到右边。现在视线向下多走一点，纸张外围还有一片更宽、更淡的暗部。

## 把刚加好的效果拆开

只用一层阴影时，提深颜色很方便，也确实能把纸边从底色里勾出来。可这张图还希望给人一点离开桌面的距离。试着从右边单独移出接触阴影：远处的暗部还在，紧贴纸边的那一下却弱了。再把接触影加回来，移走扩散影，比较纸边外那片区域。这两个动作让眼睛分别看到每一层做了什么。

推荐版把接触影下移 1 像素、模糊 2 像素；扩散影下移 9 像素、模糊 18 像素，颜色也更淡。反例同样显示“两层”，第二层却只下移 2 像素，模糊半径也只有 2 像素。两团暗色都挤在下缘，增加层数最明显的后果便是边缘加深。

这几组像素值属于这张纸和它背后的浅色表面。要是卡片只需从密集列表中划出边界，一层窄影就可能够用。重新叠第二层之前，先看看第一层已经在哪个位置留下线索，再决定还希望读者觉得纸张离桌面有多远。

## 动手比较

[`principle/book-two-shadows/recommended`](examples/recommended/index.html) · [`principle/book-two-shadows/avoid`](examples/avoid/index.html) · [`principle/book-two-shadows/comparison`](examples/comparison/index.html)

## 相关规则与源码

[Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [相对高程](#/knowledge/pattern/book-elevation) · [重叠与前后层](#/knowledge/pattern/book-layered)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181

[原始记录与字段证据](references/sources.json)
