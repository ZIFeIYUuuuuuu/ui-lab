# 点开这张肖像，中间的三百毫秒给谁看？

Grace Hopper 的缩略卡把一张纵向肖像裁进 145 × 135 像素的窗口，下面写着名字。点它，黑色背景上出现大图，左下角写着“人物资料 · Grace Hopper”。现在把大图关掉，马上再点开一次。这一遍只看眼睛从卡片移向大图的那段路。

## 同一张照片，两次打开

对照两侧使用同一个图片地址、同一张缩略卡，也都能按 Escape 返回。推荐侧给图片查看器的转场留了 300 毫秒；另一侧把时长设为零，按下去就看到大图。停在终点截图，两侧都标着同一个人的姓名。需要比较的是开始和到达之间，目光能不能顺着变化跟过去。熟悉图册、想马上读资料的人，也可以比较自己是否愿意等这段时间。

## 把裁切单独拿出来看

原图是 512 × 600 像素。缩略框接近横方形，使用 cover 填满时会舍去一部分上下画面；打开查看器后，完整构图有机会露出来。画面多出内容，本来就不等于换了一张照片。反过来，如果小图里能认出的脸落在边缘，大图又把脸放在另一处，单纯延长转场也未必能救回来。

这个示例两侧采用同样的缩略裁切，因此可以用来选择“要不要给目光一段过渡”。要决定“脸该裁在哪里”，还需要保持时长一致，另做只移动裁切中心的两张卡。给同一个局部问题留一个清楚的对照，胜过给所有放大效果规定同一个时长。

## 动手比较

- [`principle/map-wxad-wxad-21/recommended`](examples/recommended/index.html)
- [`principle/map-wxad-wxad-21/avoid`](examples/avoid/index.html)
- [`principle/map-wxad-wxad-21/comparison`](examples/comparison/index.html)

## 相关规则与源码

[放大后仍是同一个可操作对象](#/knowledge/principle/map-wxad-wxad12-3)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-wxad-21--recommended.webm)

## 来源

- Aragakey. · 容器放大 · [原文位置](https://wxad.design/abc/wxad#%E5%AE%B9%E5%99%A8%E6%94%BE%E5%A4%A7)

[原始记录与字段证据](references/sources.json)
