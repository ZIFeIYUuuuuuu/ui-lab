# 高频入口减少过渡

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 当前可操作示例

输入关键词并用方向键选中规则，连续打开比较进入时间。 每次打开都播放较长的进入过渡。

以下为原规则的设计说明与早期示例记录。

## 一次不慢，反复就有摩擦

每天反复打开搜索时，第一次觉得轻巧的入场动画会被反复累计。尤其是已经知道下一步要输入的人，看到内容仍在放大，会产生无谓等待感。

## 首次打开与再次打开分开处理

第一次打开用短淡入交代新层，后续打开直接显示，同时保留明确的搜索标题、焦点和关闭路径。即时呈现并不意味着没有反馈：输入框聚焦、结果列表更新、空结果说明都在回应用户。打开次数属于当前组件实例，刷新或重放会重新计算。

推荐入口：Example `principle/frequent-actions/recommended`，[knowledge/principles/frequent-actions/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `principle/frequent-actions/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `principle/frequent-actions/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 计数、焦点和搜索状态

首次入场 120ms，连续入场 0ms；对照组每次 900ms。Radix Dialog 管理焦点和 Escape。关键词状态在关闭后保留，允许重复打开继续检索。没有请求后端，因此这里的结果来自明确标注的本地内容列表。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 每次重播的具体代价

每次打开都从小尺寸和低透明度开始，耗时 900ms。反例不通过伪造网络请求来制造等待，问题就是重复视觉过渡本身。

## 连续开合三次再下结论

首次打开并输入“设计”，Esc 关闭后再次打开，检查关键词、焦点和次数；连续开合三次，读取实际 animation-duration，而不是只看计数文案。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 频率需要结合产品判断

适用于快捷搜索等反复打开的工作控件。首次使用需要解释空间关系的复杂流程，可以保留必要过渡。具体频率阈值没有原始统计证据，需要产品情境判断。

## 相关知识与来源

- `recipe/contextual-dialog`。

- [Emil Kowalski · Frequency of use](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

## V3 复验

快频重开搜索测首次可输入时间，不用动画长度替代输入延迟。
