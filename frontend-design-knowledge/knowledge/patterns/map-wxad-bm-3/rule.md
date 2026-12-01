# 用可调转盘识别手感差异

一次只动一根旋钮，才知道差异来自哪里。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 别让多个变量一起解释结果

把动量、阻尼和回弹一起改完，再说“手感好了”，很难知道该保留哪一个改变。转盘需要从模糊感受走向可归因的实验。

## 把一次比较变成可记录的实验

这里提供真实可拖动转盘和单变量参数面板。选定本轮变量后，其余参数恢复基准；先保存基准，再以相同方向与速度操作，对照预测落点、最终选中和实际轨迹。变量切换不会偷偷保留其他未记录的改动。

对应 Example `pattern/map-wxad-bm-3/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/patterns/map-wxad-bm-3/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 引擎和实验日志分工

Rotor.jsx 是三个知识单元共用的可迁移引擎：Pointer Events 记录实际位移和时间，rAF 画角度，松手才更新记录。实验页持有基准、轮次与人工观察。每条记录带该轮释放时实际采用的参数快照、输入类型、端点、轨迹采样和重抓标识。调整参数影响下一次释放，不篡改正在完成的实验归因。最近运行可下载真实 JSON，不把合成轨迹当作实测。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 多参数改变为何无法归因

反例提供“同时改变多个参数”，一键改变动量、阻尼、最大距离和回弹，显示变化字段。转盘确实受这些新值影响，但单次结果不能支持某个参数改善体验的结论。

对应 Example `pattern/map-wxad-bm-3/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/patterns/map-wxad-bm-3/examples/avoid/index.html`。对照 Example `pattern/map-wxad-bm-3/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

本地默认 power=220ms、damping=24、maxDistance=240deg、rebound=.2、sensitivity=.25deg/px。原文为不同视觉转盘给出过其他值；不将这些局部参数冒充原作者数据。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/patterns/map-wxad-bm-3/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `pattern/map-wxad-bm-3/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `pattern/map-wxad-bm-3/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

用同样慢拖与快甩建立基线；只改一个主要参数，重放并记录人工观察。核对 panel 数字、下载参数和实际终点一致。动画中重抓、指针取消、键盘逐项和重新开始都要实际操作。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

同一操作者两次手势也不完全相同，所以记录速度和轨迹，不宣称已经完成用户实验或偏好统计。实验台不是精确数值选择器，业务使用前需验证误选成本。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 转盘交互动画](https://wxad.design/abc/bm#%E8%BD%AC%E7%9B%98%E4%BA%A4%E4%BA%92%E5%8A%A8%E7%94%BB)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

[完整转盘引擎](implementation/Rotor.jsx) 与 [引擎样式](implementation/rotor.css) 属于迁移依赖；引擎计算连续角度，实验页负责单变量基准与人工观察。
