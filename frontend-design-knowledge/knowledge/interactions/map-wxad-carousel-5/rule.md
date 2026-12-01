# 使用回弹表达落点确认

回弹是一句确认，不应变成拦路动作。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 让确认服务下一次操作

逐项确认作品时，轻微收束可以提醒“已经对齐”；快速刷选时，每次都长时间摇摆就会增加摩擦。更强的弹性不天然等于更好的反馈。

## 强度和频率需要一起判断

提供无回弹、轻度回弹与强回弹实验，另外选择单次或快速连续使用。推荐的高频分支将回弹设为零，仍然吸附到明确停点。轻度确认用小幅欠阻尼收尾，入口与键盘操作始终不禁用。

对应 Example `interaction/map-wxad-carousel-5/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/interactions/map-wxad-carousel-5/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 中断先于新一轮收尾

共享 Rotor 引擎中弹簧为本地质量归一化模型，记录真实轨迹，不声称模拟某一真实物体。新手势先 cancelAnimationFrame；按钮连续选择重定向当前动画，而不是排队等待全部完成。reduced-motion 直接到停点，仍更新选中与记录。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 过度回弹究竟拖慢什么

反例将阻尼降到 9、回弹置 1，在高频模式仍保持大幅摆动。快速点击后可以观察更长的收尾轨迹；但本例也不把按钮锁死，明确区分“视觉拖沓”与“输入无法继续”。

对应 Example `interaction/map-wxad-carousel-5/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/interactions/map-wxad-carousel-5/examples/avoid/index.html`。对照 Example `interaction/map-wxad-carousel-5/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

本地 stiffness=180、默认 damping=24，light=.2，strong=.9；高频推荐 rebound=0。MUST 允许中断与重抓；SHOULD 在频率和任务需要下控制确认强度。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/interactions/map-wxad-carousel-5/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `interaction/map-wxad-carousel-5/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `interaction/map-wxad-carousel-5/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

分别体验正常吸附、轻度与强回弹，再快速连续下一项；在收尾中重新抓取，确认角度不跳；单次慢拖观察确认、取消指针和键盘方向键；减少动态时确认没有持续帧动画。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

适用于需要可见落点确认的浏览选择。精确数字输入、减少动态或高频扫描不应强加回弹。稳定性阈值与 3500ms 上限是本地保护，不能冒充原始资料给出的弹簧参数。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 是否需要回弹？](https://wxad.design/abc/carousel#%E6%98%AF%E5%90%A6%E9%9C%80%E8%A6%81%E5%9B%9E%E5%BC%B9%EF%BC%9F)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

共享算法见 [Rotor.jsx](../../patterns/map-wxad-bm-3/implementation/Rotor.jsx)。所有轨迹来自真实帧更新，源文章系数与本地单位不做未证实等同。
