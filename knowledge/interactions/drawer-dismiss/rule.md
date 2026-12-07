# 同样向下拖，什么时候该把抽屉关掉？

打开「滚动抽屉」，先把正文滚到能看到后面的编号。假如这时想回头看上一段，手指要向下拖。读完了，想把面板从屏幕底部收走，手指还是向下拖。单看位移的正负号，分不出这两件事。

## 先把手指放到两个位置

第一次从一段正文开始。只要前面还有内容，手指向下移动就有东西可读。第二次从顶部把手开始，这里没有可以向上翻回去的段落，移动面板便符合预期。示例把正文放在独立滚动区，让 Vaul 处理拖动与释放，还给面板留了两个停靠位置。松手后可以通过页面上的停靠比例和开关状态检查刚才发生了什么。

再把正文滚回顶端。这一步很值得单独试：滑到顶部有可能只是刚好读回第一段。反例在滚动位置归零时触发关闭，触屏移动也会直接触发关闭。到达边界和决定离开之间，本来还有一次可以继续阅读的机会，这里被省掉了。

## 关得太容易，是另一道题

如果要讨论“拖多远才关”，先把停靠点关掉。在距离阈值对照里，两边分别取 15% 和 65%；从把手开始，缓慢拖相近的距离，再轻轻放手。快速甩动会引入释放速度，留下停靠点又会多出中途吸附，两种情况下都很难从一次结果反推关闭距离。

移植到自己的项目时，我会先找一段真的够长的正文。短名单看不出滚动被抢走，光在把手上试也看不出。只有人可以正常读完，再来调收起时那一下有多轻快，顺序才合适。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `interaction/drawer-dismiss/recommended`
- [反例](examples/avoid/index.html) · `interaction/drawer-dismiss/avoid`
- [对照实验](examples/comparison/index.html) · `interaction/drawer-dismiss/comparison`
- [关闭阈值对照](examples/comparison-thresholds/index.html) · `interaction/drawer-dismiss/comparison-thresholds`

## 来源与延伸阅读

[Component.jsx](implementation/Component.jsx) · [styles.css](implementation/styles.css) · [迁移入口](implementation/usage-example.jsx) · [Emil Kowalski · Scrolling](https://emilkowal.ski/ui/building-a-drawer-component#scrolling) · [Emil Kowalski · Snap points](https://emilkowal.ski/ui/building-a-drawer-component#snap-points) · [Emil Kowalski · Background animation](https://emilkowal.ski/ui/building-a-drawer-component#background-animation) · [Emil Kowalski · Drag gesture](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture) · [Emil Kowalski · Inputs](https://emilkowal.ski/ui/building-a-drawer-component#inputs) · [Aragakey. · 滑动交互](https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92) · [Aragakey. · 连接](https://wxad.design/abc/drawer#%E8%BF%9E%E6%8E%A5) · [sources.json](references/sources.json)
