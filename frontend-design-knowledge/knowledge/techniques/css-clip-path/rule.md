# CSS Clip Path 轮廓过渡

让轮廓动，别让按钮的命中区动。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 从命中区稳定性开始

悬停后按钮忽然变宽，会把旁边内容挤走。静态效果看起来像填充，实际改变的是布局，指针与文字都可能被迫重新定位。

## 先确认两条路径能不能插值

在按钮内部创建不拥有指针的装饰伪元素，用 clip-path 裁剪该层。四顶点多边形保持相同点数与对应顺序，从左、从右或从上展开；按钮宽高、文字和点击区域保持固定。不同顶点数量不是同一条连续插值路径。

对应 Example `technique/css-clip-path/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/techniques/css-clip-path/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 轮廓、文字和裁切分开处理

四点示例分别让左右边界或上边界重合，再过渡到完整矩形。三角形选项使用静态切换，不承诺从四点路径平滑过渡。overflow 裁切、isolation 与文字 z-index 分别负责可见范围和层级。CSS.supports 仅确认语法支持，不能代替中间帧验证。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 用尺寸变化隔离反例

反例在相同按钮上改变 padding 与边框厚度。它确实影响相邻标签的位置和自身命中矩形，可以通过前后边界框测量观察。

对应 Example `technique/css-clip-path/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/techniques/css-clip-path/examples/avoid/index.html`。对照 Example `technique/css-clip-path/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

四点过渡 360ms，cubic-bezier(.2,.8,.2,1)，全部为本地实验值。三点分支与强制静态回退关闭过渡；reduced-motion 同样直达状态。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/techniques/css-clip-path/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `technique/css-clip-path/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `technique/css-clip-path/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

每个方向分别进入、退出、键盘 Focus 和触屏预览；记录开始、中间和结束的实际 computed clip-path，确认中间值不同于两端；检查按钮边界框不变。再切换三角形与静态回退。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

适用于按钮装饰，不适合用裁切隐藏仍可聚焦的重要表单字段。path()、polygon()、inset() 的插值条件不同；本地仅验证当前 Chromium 的同点数 polygon，其他浏览器不得从结果推断通过。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Manoela Ilic · 按钮的 clip-path 过渡](https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/css/base.css#L423-L443)；原始核验方式 `publisher-demo`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。
