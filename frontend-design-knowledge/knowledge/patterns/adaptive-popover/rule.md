# 自适应锚定弹层

浮层脱离裁切后，仍要记得自己的入口。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 裁切和锚定是两道题

名单放到 overflow 容器里会被切掉，挪到 body 又可能在滚动后停在旧位置。解决裁切和维持锚定需要一起考虑。

## 成熟定位算法在这里各做什么

本地采用真实 @floating-ui/react 0.27.16：FloatingPortal 处理渲染层，useFloating 管坐标，offset、flip、shift、arrow、size 分别处理距离、翻转、横移、箭头和可用尺寸。autoUpdate 只在浮层与入口同时挂载时注册，关闭后清理。

对应 Example `pattern/adaptive-popover/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/patterns/adaptive-popover/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 焦点策略不能由坐标算法代替

fixed 策略的坐标属于视口。非模态 FloatingFocusManager 将初始焦点送到搜索框，Tab 在页面语境中继续走，Escape 和选择项目关闭后返回入口。名单是对话式辅助内容，不把它伪装成已实现完整方向键语义的 ARIA menu。嵌套的两个滚动区、移动锚点按钮与窗口缩放都是真实重算路径。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 固定坐标如何失去关系

反例把固定 absolute 坐标放在裁切容器内，不监听滚动，也不处理碰撞。打开后移动锚点或缩窄窗口，会实际暴露相对位置和裁切问题。

对应 Example `pattern/adaptive-popover/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/patterns/adaptive-popover/examples/avoid/index.html`。对照 Example `pattern/adaptive-popover/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

偏移 10px，碰撞 padding 12px，最大高 320px；最小可读高 80px 是本地选择，极端短窗口需重新判断。这些不是原作者给出的普适数值。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/patterns/adaptive-popover/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `pattern/adaptive-popover/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `pattern/adaptive-popover/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

打开并输入，选择项目，Esc 返回；滚动两个祖先、移动入口、缩放视口，记录箭头与翻转。关闭后读取定位计数，再滚动和 resize，确认计数不再增长。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

空间过小或任务过长时，应考虑独立页面或 Drawer，而非继续缩小浮层。定位库不自动提供任意组件的业务语义。animationFrame 监听仅在打开时启用，以跟踪变换中的锚点；不把这个实验配置无条件推广给所有 Popover。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 自动内滚动跟随](https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E5%86%85%E6%BB%9A%E5%8A%A8%E8%B7%9F%E9%9A%8F)；原始核验方式 `article`。
- [Aragakey. · 自动翻转与偏移](https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E7%BF%BB%E8%BD%AC%E4%B8%8E%E5%81%8F%E7%A7%BB)；原始核验方式 `article`。
- [Aragakey. · 自适应高度](https://wxad.design/abc/spross#%E8%87%AA%E9%80%82%E5%BA%94%E9%AB%98%E5%BA%A6)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。
