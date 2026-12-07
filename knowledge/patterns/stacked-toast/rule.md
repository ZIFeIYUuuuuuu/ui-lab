# 三条通知叠在一起，还能撤销第二次操作吗？

连按三次「添加通知」。第一条是简报保存，第二条是稍长的权限更新，第三条又是简报保存。现在只想撤销那次权限更新。还记得它在第几层吗？

## 给中间那条留一个入口

把三条通知都放在右下角挺省地方。反例甚至只需要给每张卡设相同的右边距和下边距。代价要到第二次操作才看得见：后一张卡片盖住了前一张，连同它的「撤销」一起盖住。按最后一张上的撤销，删掉的是第三次更新。

打开推荐示例，再连发三条，点「展开通知」。找到「项目更新 2」，在这张卡上撤销。页面上的“保留更新”现在应该只剩 1、3。第二条恰好比相邻两条长；展开后的间距要容得下它的正文和按钮。收起时可以借用同一块屏幕，读到某条、要对它动手时，就得把这块空间还回来。

## 关掉卡片，还是撤回那次更新？

再试一次，这回点「清除通知」。提示卡消失了，保留更新的编号还在。这个小差别决定了接口该怎么写。演示给每次更新分配一个递增编号，撤销回调拿着那次操作的编号，即使队列已经重排也能找到它。关闭和超时只处理提示卡的生命周期。

这个例子处理的是本地更新。把它用于已经提交到服务器的权限操作时，真正需要回答的是服务端能否撤销，以及撤销失败后去哪里找回记录。通知出现的那几秒，适合提供捷径。持久记录还需要自己的位置。

## 打开示例

- [推荐示例](examples/recommended/index.html) · `pattern/stacked-toast/recommended`
- [反例](examples/avoid/index.html) · `pattern/stacked-toast/avoid`
- [对照实验](examples/comparison/index.html) · `pattern/stacked-toast/comparison`

## 来源与延伸阅读

[Component.jsx](implementation/Component.jsx) · [styles.css](implementation/styles.css) · [迁移入口](implementation/usage-example.jsx) · [Emil Kowalski · Stacking toasts](https://emilkowal.ski/ui/building-a-toast-component#stacking-toasts) · [Emil Kowalski · Animations](https://emilkowal.ski/ui/building-a-toast-component#animations) · [Emil Kowalski · Swiping](https://emilkowal.ski/ui/building-a-toast-component#swiping) · [Emil Kowalski · Expanding toasts](https://emilkowal.ski/ui/building-a-toast-component#expanding-toasts) · [Emil Kowalski · The big little details](https://emilkowal.ski/ui/building-a-toast-component#the-big-little-details) · [sources.json](references/sources.json)
