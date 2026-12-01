# 拖拽时直接更新抽屉 transform

拖动一层，不必让整个子树跟着重算。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 一个局部运动为什么影响后代

长列表里移动抽屉时，看起来只有外壳在动，代码却可能更新一个被几百个后代继承的 CSS 变量。局部运动因此带上了更大的样式传播范围。

## 把高频写入留在目标节点

推荐用 Pointer Events 抓取把手，pointer capture 保持出界释放路径，以 requestAnimationFrame 合并同帧输入，只在目标面板上写 transform。正文独立滚动，不把长内容本身变成拖动区域。两边使用相同条数、DOM 内容、视口与把手，变量实现是针对性反例。

对应 Example `technique/direct-drawer-transform/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/techniques/direct-drawer-transform/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 释放、取消和关闭的清理

位移存在 ref 中，不逐帧 setState。每帧只排一个回调；up/cancel 取消待执行帧，使用 180ms 复位，再清除内联 transform 或祖先变量。对话框关闭与卸载也清理，避免下一次打开继承残留。演示记录真实写入次数，不把它叫 FPS。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 反例不需要假装卡顿

反例把 --p2-drag-y 写到包含整个列表的共同祖先，面板读取变量定位，变量沿后代继承。它仍能拖动和复位；问题是更新作用域，不是必须人为制造卡顿。

对应 Example `technique/direct-drawer-transform/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/techniques/direct-drawer-transform/examples/avoid/index.html`。对照 Example `technique/direct-drawer-transform/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

后代条数 100–800，默认 400；位移单位 px。复位 180ms 为本地参数。MUST 在取消和卸载清理帧与内联样式；SHOULD 将高频更新限制在被拖动节点。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/techniques/direct-drawer-transform/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `technique/direct-drawer-transform/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `technique/direct-drawer-transform/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

把相同长列表调到 800；缓慢与快速拖动、移出把手、释放和取消，查看作用域与清理结果。使用真实浏览器 CDP Performance 采样样式重算指标；只记录当前运行观察，不推导跨设备优劣。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

在大多数设备上是否更快需要实测。不能因直接写 transform 就承诺合成线程、恒定帧率或零重算。这个案例只做把手拖动与复位，不是完整滚动仲裁系统；相关机制另见既有 Drawer 知识。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源

- `interaction/drawer-dismiss`：已有完整单元。
- `recipe/filter-drawer`：只保留原始关联，本批不建设。

- [Emil Kowalski · Drag gesture](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。
