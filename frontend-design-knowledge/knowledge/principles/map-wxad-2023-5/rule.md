# 把还原当作设计重建

一张截图没有画出所有约束。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 静态稿没有说完的事情

760px 参考稿里的标题很短，保存动作正好在右上角。页面变窄或内容变长后，照搬像素位置就会让主要动作离开可见区域。

## 先保住任务约束，再还原形状

先把静态稿拆成不随环境改变的约束：文档标题可读、保存可达、项目导航能找到、正文独立承载长内容。示例附本项目自绘 SVG 参考稿，不分发外部设计稿。随后用同一套真实 HTML 重建响应式设置页。

对应 Example `principle/map-wxad-2023-5/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/principles/map-wxad-2023-5/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 把宽度、内容和输入方式变成变量

模拟宽度 280–760px，同时受实际容器宽度限制；container query 在 540px 改变两栏/单栏布局。标题允许长词断行，工具栏换行，窄屏项目导航变为紧凑横排，正文可滚动。按钮仍更新本地保存状态，页面不是只有截图。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 固定宽度为什么只在一个环境成立

反例把子页面固定在 760px，宽标题和保存按钮维持横排，再让窄容器裁切。相同内容与输入路径下，触屏用户看不到右侧主要操作；键盘可能触发隐式滚动，不能据此声称触屏也同样可达。

对应 Example `principle/map-wxad-2023-5/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/principles/map-wxad-2023-5/examples/avoid/index.html`。对照 Example `principle/map-wxad-2023-5/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

本地断点 540px、参考宽 760px、正文最大高 300px，均为演示约束。MUST 在目标宽度与长文案下检查主操作；SHOULD 根据任务稳定性而非单张截图相似度验收。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/principles/map-wxad-2023-5/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `principle/map-wxad-2023-5/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `principle/map-wxad-2023-5/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

切换宽度 280/540/760 与长短内容，实际点击保存、导航，滚动正文；在 390px 触屏和键盘下检查可见矩形、焦点与状态。对照反例的裁切位置，不把固定稿截图好看当成通过。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

这不是像素对齐考核，也不是重做知识库网站。只在独立 Demo 子树重建虚构文档页。简单改字不值得全面建立模型；生产项目的断点应由真实内容而非这一个 540px 决定。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 0723：如何理解重构（设计稿还原）的工作？](https://wxad.design/abc/2023#0723%EF%BC%9A%E5%A6%82%E4%BD%95%E7%90%86%E8%A7%A3%E9%87%8D%E6%9E%84%EF%BC%88%E8%AE%BE%E8%AE%A1%E7%A8%BF%E8%BF%98%E5%8E%9F%EF%BC%89%E7%9A%84%E5%B7%A5%E4%BD%9C%EF%BC%9F)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。
