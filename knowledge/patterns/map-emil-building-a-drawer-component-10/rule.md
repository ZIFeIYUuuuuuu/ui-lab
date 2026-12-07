# 多读一句交付说明，抽屉要跟着长高吗？

点“打开交付说明”。先记住抽屉上沿在屏幕什么位置，再按“展开长说明”。这一次点击只多要了一点信息：页码、出血线和油墨批号。你会希望下面的纸面长高，把后面的页面再盖住一截吗？

## 两个按钮，各管一次变化

这张底页给了两个按钮。展开说明会换掉正文；切换停靠层级会把底页送往全开或中间档。试着按“切换停靠层级”，再回到中间档。一遍就能记住，这里既能读摘要，也给背景留着位置。

推荐版为中间档留了固定的 42%。短文变长，该档仍指向同一位置。反例在展开长文后把同一档改成 70%。最容易检查的方法是展开长文、切到全开、再回中间档，看停点读数和上沿分别落在哪里。两边显示的序号都还是 1，这个相同的序号代表的空间已经不同了。

让面板按内容长高有实际好处：短菜单可以刚好包住选项。可是摘要和全开一旦构成两个供人往返的阅读位置，内容长度再去改写中间档，就等于把“回到刚才那里”的目的地挪走了。定义停点之前，先决定那一档承诺的究竟是一种阅读位置，还是刚好装下这段文字的高度。

## 动手比较

[`pattern/map-emil-building-a-drawer-component-10/recommended`](examples/recommended/index.html) · [`pattern/map-emil-building-a-drawer-component-10/avoid`](examples/avoid/index.html) · [`pattern/map-emil-building-a-drawer-component-10/comparison`](examples/comparison/index.html)

## 相关规则与源码

[抽屉滚动与拖拽仲裁](#/knowledge/interaction/drawer-dismiss) · [拖拽时直接更新抽屉 transform](#/knowledge/technique/direct-drawer-transform) · [为抽屉手势定义分支和停点](#/knowledge/pattern/map-wxad-drawer-6) · [拖拽高频更新走小范围渲染](#/knowledge/technique/map-emil-building-a-drawer-component-4) · [承载筛选子流程的抽屉](#/knowledge/recipe/filter-drawer)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Emil Kowalski · Snap points · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#snap-points)

[原始记录与字段证据](references/sources.json)
