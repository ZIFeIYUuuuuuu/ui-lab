# 在真实页面里校准设计语言

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 当前可操作示例

从分段选择器切换印务工作区的主题，并保存选择，刷新后核对。 孤立检查色块，难以判断真实阅读表面。

以下为原规则的设计说明与早期示例记录。

## 孤立按钮不能代表完整页面

一个圆角在按钮上看起来不错，放到输入框、卡片和紧凑工具栏里可能就变得不协调。孤立组件不能告诉你长文案、布局密度和多种容器是否仍然成立。

## 把 Token 放进设置任务

把项目设置作为最小真实页面：有标题、保存动作、名称输入、成员卡片和状态。圆角、间距、字体通过 CSS 变量传给这些对象，按钮变体可在填充和描边间切换。每次只改变一类变量，再观察完整任务路径，而不是同时动所有参数后凭印象判断。

推荐入口：Example `principle/calibrate-design-language/recommended`，[knowledge/principles/calibrate-design-language/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `principle/calibrate-design-language/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `principle/calibrate-design-language/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 变量的作用域与调节范围

圆角 0–24px，间距 8–28px，字体 16–20px。默认 8/16/16。变量只作用于样例子树，不污染工作台；设置状态是本地交互，刷新恢复默认。按钮变体不改变操作含义。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 局部好看，整体却不一致

反例仅让孤立按钮接受 Token，其余输入框和卡片各自使用不同圆角、字体与密度。它并非“随机做丑”，而是具体展示局部调优没有传播到真实页面。

## 同时检查按钮、输入框与卡片

改变圆角、间距、字号和按钮变体；对照按钮、输入框、成员卡片，点击保存并编辑成员，观察整体布局和状态。390px 下重复调节，检查内容换行。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 不要用主题调整掩盖功能问题

适用于主题治理和设计语言演进。局部点击失败、数据错乱应先定位原因，不能用全局 Token 变更替代修复。样例不覆盖真实产品的全部内容长度或语言。

## 相关知识与来源



- [Aragakey. · 设计语言的维护](https://wxad.design/abc/facing-agents-and-designers#%E8%AE%BE%E8%AE%A1%E8%AF%AD%E8%A8%80%E7%9A%84%E7%BB%B4%E6%8A%A4)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

## V3 复验

校准颜色和间距前先用窄屏长文案验证设计语言的适应范围。
