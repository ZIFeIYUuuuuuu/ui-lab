# 悬浮抽屉

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 当前可操作示例

打开项目设置，改名后保存，观察侧页面与原页面的边界。 去掉边距和背景分层后，独立页面的边界变弱。

以下为原规则的设计说明与早期示例记录。

## 子流程需要自己的承载空间

在原页面旁打开项目设置时，面板既属于当前项目，又需要一个独立的编辑空间。完全贴边、无分隔的同色区域容易让人误以为仍在操作背景页面。

## 边距、遮罩和背景各司其职

右侧面板与视口四周保留 16px，面板上方保持清晰边界，遮罩降低背景的竞争而不抹掉上下文。内部使用标题、可滚动正文和固定操作区，让较长设置表单拥有稳定的保存与关闭入口。桌面窄侧栏适合该子流程；移动端保留可用宽度。

推荐入口：Example `pattern/floating-drawer/recommended`，[knowledge/patterns/floating-drawer/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `pattern/floating-drawer/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `pattern/floating-drawer/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 布局、正文滚动与操作区

宽度 min(480px, 100vw - 32px)，边距 16px，圆角 20px；遮罩 alpha .32。使用 Vaul direction=right，继承焦点管理和关闭路径。本地保存状态保持在组件实例内。动画参数沿 Vaul 1.1.2，不将它伪装成源文章的固定要求。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 贴边同色面板的层级问题

反例移除间距、遮罩、阴影及边界，让面板贴在原页面上。内容与动作保持一致，可比较空间层级，而不是拿缺功能页面作对照。

## 用长内容和窄窗口检查抽屉

打开、滚动至底部、保存、关闭；再次打开后 Esc；检查焦点返回触发器。比较桌面与 390px 的边距、内容承载和背景可辨认程度。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 不必把每个动作都装进抽屉

适用于完整设置等子流程；短反馈可优先评估就地提示。Vaul 上游不再积极维护，生产迁移应重新评估；本次仅固定版本研究，不保证所有浏览器表现。

## 相关知识与来源

- `recipe/filter-drawer`。

- [Aragakey. · 桌面端 Drawer](https://wxad.design/abc/drawer#%E6%A1%8C%E9%9D%A2%E7%AB%AF-drawer)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

## V3 复验

区分右侧悬浮表面、遮罩、关闭回退和可触边界。
