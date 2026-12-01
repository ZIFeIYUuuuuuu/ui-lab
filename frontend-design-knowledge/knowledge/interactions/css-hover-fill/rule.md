# CSS 伪元素悬停过渡

把会动的背景和文字分开。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 一个背景层，也有三个常见坑

悬停填充看似只有一个颜色变化，实际经常在层叠、裁切和布局上出错：背景盖住标题，按钮越悬停越大，或伪元素从错误方向退出。

## 让文字与填充各在自己的层

按钮建立 isolation 上下文，overflow:hidden 裁切背景，::before 作为单独背景层，文字处在可见前景。默认深色背景和白字；悬停或键盘聚焦时背景向上移开，露出浅色底并切换深色文字。用显式预览按钮让触屏也能观察该状态，但原按钮始终可直接激活。

推荐入口：Example `interaction/css-hover-fill/recommended`，[knowledge/interactions/css-hover-fill/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `interaction/css-hover-fill/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `interaction/css-hover-fill/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 方向、裁切、时间与曲线

translateY(0) 到 translateY(-101%)；默认 300ms，可调 100–600ms；cubic-bezier(.7,0,.2,1)。不通过 padding 或宽高完成推荐动画，减少动态时 transition:none，点击计数仍生效。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 盖字、错向和布局跳动

反例把背景置于文字上层，向右移动且改变 padding。结果是局部文字被覆盖、按钮宽高变化推动相邻内容，这些问题可在同一行的前后标签上直接观察。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `interaction/css-hover-fill/recommended`；源码路径 `knowledge/interactions/css-hover-fill/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `interaction/css-hover-fill/comparison`；路径 `knowledge/interactions/css-hover-fill/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `interaction/css-hover-fill/avoid`；路径 `knowledge/interactions/css-hover-fill/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `interaction/css-hover-fill/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 边界框与输入方式一起检查

先移入、移出，再键盘 Focus；打开触屏预览并实际激活按钮。比较前后边界框和伪元素 transform；reduced-motion 下检查状态仍可达。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## CSS 填充和共享背景各有用途

适用于单按钮轻量反馈。共享组背景应参考 hover-fill；两条 ID 保留独立。实现为原创 CSS，参考 Codrops 指定 commit 的公开示例，不分发外部图片或商业资源。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源



- [Manoela Ilic · Pan 按钮的悬停填充](https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/css/base.css#L208-L230)，原始核验方式 `publisher-demo`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。
