# 释放速度决定惯性距离

松手之后走多远，要看刚才有多快。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 慢拖与快甩表达不同意图

慢慢挪一点，是在细看；快速甩动，则可能是在扫过一组作品。若两者都固定滑动三项，手势意图就失去意义。

## 先把时间单位说清楚

在最近约 100ms 的真实指针样本中计算角速度，单位统一为 deg/ms，再乘以以 ms 表示的惯性系数得到角距离。预测位置先限幅，再吸附到 30deg 的可选停点。精确选择模式最多额外一项，避免高速跨过多个目标。

对应 Example `principle/map-wxad-carousel-3/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/principles/map-wxad-carousel-3/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 预测、限幅、吸附与重抓

直接映射敏感度为 .25deg/px。释放停顿超过 110ms 时速度视为零，避免久停后仍继承陈旧速度。正在收尾时，新指针先取消 rAF，接手 angle ref 中当前已绘制角度，不跳回上次目标。速度、预测、距离和最终值在同一条真实运行记录里。散点图只画实际释放样本，横轴为速度、纵轴为惯性距离，不添加虚构数据或拟合曲线。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 固定三项并不理解释放速度

反例无论快慢都固定增加 90deg，精确模式也不限制；重抓时主动跳到旧目标。这些差异来自实际算法分支，不是伪造对比数据。

对应 Example `principle/map-wxad-carousel-3/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/principles/map-wxad-carousel-3/examples/avoid/index.html`。对照 Example `principle/map-wxad-carousel-3/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

本地系数 0–800ms，默认 220ms；最大惯性 240deg，吸附步长 30deg。MUST 在速度与系数之间统一单位；MUST 重抓当前角度；SHOULD 按任务限制惯性距离。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/principles/map-wxad-carousel-3/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `principle/map-wxad-carousel-3/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `principle/map-wxad-carousel-3/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

相同拖动距离下慢拖和快甩，比较测得速度与惯性距离；系数设为零，确认无额外惯性；精确模式限制到 30deg 内；收尾未完重抓，核对前后角度连续。反例应显示固定距离及重抓跳变。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

源文章写过 power=.35，但当前资料没有让它与本案例 deg/ms 的系数建立可确认等价单位。这里只标明其来源，不挪用为本地默认值。高误选成本的精确输入宜使用离散控件，不把惯性变成强制交互。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 松开手指后，应该停在哪？](https://wxad.design/abc/carousel#%E6%9D%BE%E5%BC%80%E6%89%8B%E6%8C%87%E5%90%8E%EF%BC%8C%E5%BA%94%E8%AF%A5%E5%81%9C%E5%9C%A8%E5%93%AA%EF%BC%9F)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

共享算法见 [Rotor.jsx](../../patterns/map-wxad-bm-3/implementation/Rotor.jsx)。所有轨迹来自真实帧更新，源文章系数与本地单位不做未证实等同。
