# 轮盘变“沉”了，究竟改了什么？

随手拨一下工序轮盘，它越过“正文”，停在了别处。把阻力调大，再拨一下，好像收得干脆多了。但这两次手指究竟用了多大力？凭最后停在哪个词上，很难给阻力下结论。

## 暂时把手拿开

轮盘旁边留了个「以同一初速启动」。先在较低阻力下点一次，等到“停稳”，看读数里的毫秒数。调高阻力，再用同一按钮启动。推荐示例两次都以 200 度每秒起转，只改减速时的阻力。这样再比较停稳时间，才有理由把差别归到阻力上。

角度也有用，但要小心读。示例输出的是停下那一刻的轮盘角度，下一次启动会接着眼前的位置转。若要比较两次滑过的距离，就要连各自的起始角度一起记；只抄两个终点，可能把第一次留下的位置也算进第二次。

## 反例里的按钮说了同一句话

在另一侧改变阻力时，启动速度和最高速度也取滑杆当前的数值。阻力调大，轮盘一方面更快减速，一方面又被推得更快。哪怕最后两次看起来差不多，也可能是两个改动互相抵消。光看按钮上的“同一初速”会错过这件事。

参数分清以后，再回到手拨。按钮适合研究一个变量，手拨才能告诉你在挑选某一道工序时，会不会轻轻一碰就越过目标。两次试验回答的问题不同，都值得留。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `pattern/map-wxad-bm-3/recommended`
- [反例](examples/avoid/index.html) · `pattern/map-wxad-bm-3/avoid`
- [对照实验](examples/comparison/index.html) · `pattern/map-wxad-bm-3/comparison`

## 来源与延伸阅读

[Component.jsx](implementation/Component.jsx) · [styles.css](implementation/styles.css) · [迁移用法](implementation/usage-example.jsx) · [Aragakey. · 转盘交互动画](https://wxad.design/abc/bm#%E8%BD%AC%E7%9B%98%E4%BA%A4%E4%BA%92%E5%8A%A8%E7%94%BB) · [sources.json](references/sources.json) · [完整转盘引擎](implementation/Rotor.jsx) · [引擎样式](implementation/rotor.css)
