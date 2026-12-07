# 第一批知识资产验收报告

日期：2026-12-01。交付位置：`/Users/zifeiyu/Desktop/ui-lab`。本批已建设原始数组前 10 条独立知识单元、31 个真实 HTML 示例入口，并完成可执行的 Chromium 验收。**结论为带一项环境阻塞的交付：54 项不同场景 PASS，1 项 NOT_TESTED；没有把后台隐藏计时标为已通过。** 9 个单元的本地矩阵为 VERIFIED，Toast 为 DEMO_VERIFIED。所有原始规则的 review.status 仍为 pending，等待人工审核。

## 交付范围

全量原始数据有 156 条知识、398 条关联、42 篇文章、1 本书与 4 个来源。完整读取并审计了各顶层集合及各类字段，结构审计见 [source-audit.json](source-audit.json)。[全量索引](../catalog/knowledge-index.json) 保留 156 条，未建设的 146 条为 NOT_IMPLEMENTED，没有文章、案例或占位知识单元。

每个已建设单元均有 rule.md、manifest.json、references/sources.json、recommended / avoid / comparison 的 HTML 和 React 入口、生产组件、CSS 与迁移用法。文章分别解释问题、取舍、实现、参数、状态、适用边界及验收；推荐和反例都有明确 Example ID 和本地路径。复杂同组 Hover 另含按钮、卡片与 Tabs 三个实际操作区；Token 案例为可调的完整设置页。没有实现 Skill、Agent、自动注入、CI 门禁或下一批知识。

## 知识交付清单

所有路径相对于仓库根，以下链接可直接定位资产。源码列中的目录还包含 styles.css 与 usage-example.jsx。

| 原始 ID / 名称 | 规则与元数据 | 推荐 / 反例 / 对照 | 可迁移源码 | 实际交互依赖 | 本地验收 |
|---|---|---|---|---|---|
| `principle/action-hierarchy`<br>操作的视觉层级 | [rule](../knowledge/principles/action-hierarchy/rule.md) · [manifest](../knowledge/principles/action-hierarchy/manifest.json) | [推荐](../knowledge/principles/action-hierarchy/examples/recommended/index.html) / [反例](../knowledge/principles/action-hierarchy/examples/avoid/index.html) / [对照](../knowledge/principles/action-hierarchy/examples/comparison/index.html) | [Component.jsx](../knowledge/principles/action-hierarchy/implementation/Component.jsx) | @radix-ui/react-dialog | VERIFIED；[记录](../reports/evidence/principle--action-hierarchy/results.json) |
| `principle/functional-motion`<br>动效服务任务 | [rule](../knowledge/principles/functional-motion/rule.md) · [manifest](../knowledge/principles/functional-motion/manifest.json) | [推荐](../knowledge/principles/functional-motion/examples/recommended/index.html) / [反例](../knowledge/principles/functional-motion/examples/avoid/index.html) / [对照](../knowledge/principles/functional-motion/examples/comparison/index.html) | [Component.jsx](../knowledge/principles/functional-motion/implementation/Component.jsx) | 原生 CSS / Web API | VERIFIED；[记录](../reports/evidence/principle--functional-motion/results.json) |
| `principle/frequent-actions`<br>高频入口减少过渡 | [rule](../knowledge/principles/frequent-actions/rule.md) · [manifest](../knowledge/principles/frequent-actions/manifest.json) | [推荐](../knowledge/principles/frequent-actions/examples/recommended/index.html) / [反例](../knowledge/principles/frequent-actions/examples/avoid/index.html) / [对照](../knowledge/principles/frequent-actions/examples/comparison/index.html) | [Component.jsx](../knowledge/principles/frequent-actions/implementation/Component.jsx) | @radix-ui/react-dialog | VERIFIED；[记录](../reports/evidence/principle--frequent-actions/results.json) |
| `principle/calibrate-design-language`<br>在真实页面里校准设计语言 | [rule](../knowledge/principles/calibrate-design-language/rule.md) · [manifest](../knowledge/principles/calibrate-design-language/manifest.json) | [推荐](../knowledge/principles/calibrate-design-language/examples/recommended/index.html) / [反例](../knowledge/principles/calibrate-design-language/examples/avoid/index.html) / [对照](../knowledge/principles/calibrate-design-language/examples/comparison/index.html) | [Component.jsx](../knowledge/principles/calibrate-design-language/implementation/Component.jsx) | 原生 CSS / Web API | VERIFIED；[记录](../reports/evidence/principle--calibrate-design-language/results.json) |
| `pattern/floating-drawer`<br>悬浮抽屉 | [rule](../knowledge/patterns/floating-drawer/rule.md) · [manifest](../knowledge/patterns/floating-drawer/manifest.json) | [推荐](../knowledge/patterns/floating-drawer/examples/recommended/index.html) / [反例](../knowledge/patterns/floating-drawer/examples/avoid/index.html) / [对照](../knowledge/patterns/floating-drawer/examples/comparison/index.html) | [Component.jsx](../knowledge/patterns/floating-drawer/implementation/Component.jsx) | vaul | VERIFIED；[记录](../reports/evidence/pattern--floating-drawer/results.json) |
| `pattern/stacked-toast`<br>堆叠 Toast | [rule](../knowledge/patterns/stacked-toast/rule.md) · [manifest](../knowledge/patterns/stacked-toast/manifest.json) | [推荐](../knowledge/patterns/stacked-toast/examples/recommended/index.html) / [反例](../knowledge/patterns/stacked-toast/examples/avoid/index.html) / [对照](../knowledge/patterns/stacked-toast/examples/comparison/index.html) | [Component.jsx](../knowledge/patterns/stacked-toast/implementation/Component.jsx) | sonner | DEMO_VERIFIED；[记录](../reports/evidence/pattern--stacked-toast/results.json) |
| `interaction/hover-fill`<br>HoverFill 悬浮填充 | [rule](../knowledge/interactions/hover-fill/rule.md) · [manifest](../knowledge/interactions/hover-fill/manifest.json) | [推荐](../knowledge/interactions/hover-fill/examples/recommended/index.html) / [反例](../knowledge/interactions/hover-fill/examples/avoid/index.html) / [对照](../knowledge/interactions/hover-fill/examples/comparison/index.html) | [Component.jsx](../knowledge/interactions/hover-fill/implementation/Component.jsx) | 原生 CSS / Web API | VERIFIED；[记录](../reports/evidence/interaction--hover-fill/results.json) |
| `interaction/drawer-dismiss`<br>抽屉滚动与拖拽仲裁 | [rule](../knowledge/interactions/drawer-dismiss/rule.md) · [manifest](../knowledge/interactions/drawer-dismiss/manifest.json) | [推荐](../knowledge/interactions/drawer-dismiss/examples/recommended/index.html) / [反例](../knowledge/interactions/drawer-dismiss/examples/avoid/index.html) / [对照](../knowledge/interactions/drawer-dismiss/examples/comparison/index.html) · [阈值对照](../knowledge/interactions/drawer-dismiss/examples/comparison-thresholds/index.html) | [Component.jsx](../knowledge/interactions/drawer-dismiss/implementation/Component.jsx) | vaul | VERIFIED；[记录](../reports/evidence/interaction--drawer-dismiss/results.json) |
| `interaction/dialog-click-origin`<br>从触发位置展开对话框 | [rule](../knowledge/interactions/dialog-click-origin/rule.md) · [manifest](../knowledge/interactions/dialog-click-origin/manifest.json) | [推荐](../knowledge/interactions/dialog-click-origin/examples/recommended/index.html) / [反例](../knowledge/interactions/dialog-click-origin/examples/avoid/index.html) / [对照](../knowledge/interactions/dialog-click-origin/examples/comparison/index.html) | [Component.jsx](../knowledge/interactions/dialog-click-origin/implementation/Component.jsx) | @radix-ui/react-dialog | VERIFIED；[记录](../reports/evidence/interaction--dialog-click-origin/results.json) |
| `interaction/css-hover-fill`<br>CSS 伪元素悬停过渡 | [rule](../knowledge/interactions/css-hover-fill/rule.md) · [manifest](../knowledge/interactions/css-hover-fill/manifest.json) | [推荐](../knowledge/interactions/css-hover-fill/examples/recommended/index.html) / [反例](../knowledge/interactions/css-hover-fill/examples/avoid/index.html) / [对照](../knowledge/interactions/css-hover-fill/examples/comparison/index.html) | [Component.jsx](../knowledge/interactions/css-hover-fill/implementation/Component.jsx) | 原生 CSS / Web API | VERIFIED；[记录](../reports/evidence/interaction--css-hover-fill/results.json) |

## 开源库核验

| 库 | 实际固定版本 | License / GitHub | 对应知识与使用文件 | 结论 |
|---|---|---|---|---|
| @radix-ui/react-dialog | 1.1.15 | [MIT](../libraries/radix-ui-react-dialog/LICENSE) · [官方仓库](https://github.com/radix-ui/primitives) | `principle/frequent-actions`：`knowledge/principles/frequent-actions/implementation/Component.jsx`；`principle/action-hierarchy`：`knowledge/principles/action-hierarchy/implementation/Component.jsx`；`interaction/dialog-click-origin`：`knowledge/interactions/dialog-click-origin/implementation/Component.jsx` | INTEGRATED_CHROMIUM_VERIFIED |
| vaul | 1.1.2 | [MIT](../libraries/vaul/LICENSE) · [官方仓库](https://github.com/emilkowalski/vaul) | `pattern/floating-drawer`：`knowledge/patterns/floating-drawer/implementation/Component.jsx`；`interaction/drawer-dismiss`：`knowledge/interactions/drawer-dismiss/implementation/Component.jsx` | INTEGRATED_CHROMIUM_VERIFIED |
| sonner | 2.0.7 | [MIT](../libraries/sonner/LICENSE) · [官方仓库](https://github.com/emilkowalski/sonner) | `pattern/stacked-toast`：`knowledge/patterns/stacked-toast/implementation/Component.jsx` | INTEGRATED_CHROMIUM_VERIFIED_WITH_GAP |

[依赖注册表](../catalog/library-registry.json) 保存官方文档、实际版本、维护核验、License 与实际使用位置；[方案取舍](library-evaluation.md) 比较原生 CSS、WAAPI、专用组件库和未采用候选方案。Motion、GSAP、Base UI、React Aria 没有被标记为已集成。Vaul 官方 README 声明不再积极维护，本批固定其实际版本作为可运行参考，生产迁移需重新评估。Sonner 的最新提交查询被 GitHub API rate limit 阻止，未伪造日期；官方 README 与许可证已读取。全部安装包的许可文本汇总于 [THIRD_PARTY_NOTICES](../libraries/THIRD_PARTY_NOTICES.md)。

## 浏览器与测试结果

真实 Google Chrome / Chromium 158.0.8127.37；桌面 1440×1000，移动模拟 390×844，鼠标、键盘与 CDP 原生触摸。所有数据是明确的本地演示内容，本项目无业务后端、模型或供应商验证前提。**没有 fixture、mock、stub、固定模型输出或网络请求拦截。**

[最终合并矩阵](acceptance-results.json) 包含 54 个 PASS 和 1 个 NOT_TESTED。基础 43 项加扩展 6 项、收尾 4 项和独立距离阈值 1 项；最后另做 7 条修复回归记录，其中与已列场景同名者覆盖旧结果，不重复计算通过率。

- [完整静态产物浏览器记录](browser-results.json)：31 个推荐、反面和对照页面实际操作，10 个控制台检查，目录/源码/移动布局、Dialog reduced-motion、HoverFill 触屏。
- [扩展检查](extended-results.json)：通知计时、触屏展开、动态高度；真实触摸滚动、取消、慢放、快甩；焦点陷阱、重复关闭；减少动态；移动抽屉；后台隐藏计时。
- [收尾检查](final-surface-results.json)：抽屉间距命中遮罩、长内容回归；Toast 完全展开后无重叠；向上拖动停靠与长距离慢放；31 个 HTML 及文章、manifest、源码链接 HTTP 200。
- [独立阈值对照](threshold-results.json) 补充两个不同实际参数的同距慢放。
- [抽屉修复回归](drawer-regression-results.json)：修复后沿原始正面、反面、对照路径重验，并检查控制台及相关工作台路径。

### 场景矩阵

以下每行是实际执行的场景，不将打开页面等同于交互验收。每项含子步骤，精确的点击、断言和输入可读 scripts/verify-browser.mjs、verify-extended.mjs 与 verify-final-surface.mjs。

| Knowledge ID | 场景 | 结果 | 原始记录 |
|---|---|---|---|
| `principle/action-hierarchy` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/action-hierarchy` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/action-hierarchy` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/action-hierarchy` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `principle/functional-motion` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/functional-motion` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/functional-motion` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/functional-motion` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `principle/frequent-actions` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/frequent-actions` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/frequent-actions` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/frequent-actions` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `principle/calibrate-design-language` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/calibrate-design-language` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/calibrate-design-language` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `principle/calibrate-design-language` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `pattern/floating-drawer` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/floating-drawer` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/floating-drawer` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/floating-drawer` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `pattern/stacked-toast` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/stacked-toast` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/stacked-toast` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `pattern/stacked-toast` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `interaction/hover-fill` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/hover-fill` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/hover-fill` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/hover-fill` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `interaction/drawer-dismiss` | recommended 页面与真实交互 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/drawer-dismiss` | avoid 页面与真实交互 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/drawer-dismiss` | comparison 页面与真实交互 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/drawer-dismiss` | 无严重浏览器错误 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/dialog-click-origin` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/dialog-click-origin` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/dialog-click-origin` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/dialog-click-origin` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `interaction/css-hover-fill` | recommended 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/css-hover-fill` | avoid 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/css-hover-fill` | comparison 页面与真实交互 | PASS | [browser-results.json](browser-results.json) |
| `interaction/css-hover-fill` | 无严重浏览器错误 | PASS | [browser-results.json](browser-results.json) |
| `demo-lab` | 目录、筛选、源码复制与移动布局 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/dialog-click-origin` | reduced-motion 禁用实际 WAAPI 动画 | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `interaction/hover-fill` | 触屏按钮、卡片与 Tabs | PASS | [drawer-regression-results.json](drawer-regression-results.json) |
| `pattern/stacked-toast` | 自动关闭、悬停暂停、动态高度与触屏展开 | PASS | [extended-results.json](extended-results.json) |
| `interaction/drawer-dismiss` | 触摸真实输入、滚动、慢速复位、快速关闭与取消 | PASS | [extended-results.json](extended-results.json) |
| `interaction/dialog-click-origin` | 焦点陷阱、点击关闭与快速重复 | PASS | [extended-results.json](extended-results.json) |
| `principle/functional-motion` | reduced-motion 保留实际步骤和内容 | PASS | [extended-results.json](extended-results.json) |
| `interaction/css-hover-fill` | reduced-motion 与触屏点击等价路径 | PASS | [extended-results.json](extended-results.json) |
| `pattern/floating-drawer` | 移动视口、背景点击与焦点归还 | PASS | [extended-results.json](extended-results.json) |
| `pattern/stacked-toast` | 真实标签页隐藏暂停计时 | NOT_TESTED | [extended-results.json](extended-results.json) |
| `pattern/floating-drawer` | 悬浮边距覆盖层修复与原操作回归 | PASS | [final-surface-results.json](final-surface-results.json) |
| `pattern/stacked-toast` | 完成展开后的真实布局截图 | PASS | [final-surface-results.json](final-surface-results.json) |
| `interaction/drawer-dismiss` | 向上拖动停靠与长距离慢放 | PASS | [final-surface-results.json](final-surface-results.json) |
| `demo-lab` | 最终桌面、移动页与静态资产链接 | PASS | [final-surface-results.json](final-surface-results.json) |
| `interaction/drawer-dismiss` | 无停靠点时 15% 与 65% 距离阈值同距慢拖对照 | PASS | [threshold-results.json](threshold-results.json) |

### 截图与录屏

每条单元的 manifest 均链接推荐、反面、对照截图、results.json 及 interaction.webm。视频由实际 Chromium 会话产生，没有使用外部图片、视频或合成画面代替操作。

- [桌面首页](evidence/home-desktop.png)、[详情页](evidence/detail-desktop.png)、[移动首页](evidence/home-mobile.png)。
- [悬浮抽屉打开](evidence/pattern--floating-drawer/recommended-open.png)、[Toast 完全展开](evidence/pattern--stacked-toast/recommended-expanded.png)。
- [触摸取消](evidence/drawer-touch-cancel.png)、[上拖与长距离慢放](evidence/interaction--drawer-dismiss/snap-after-long-release.png)、[触屏 HoverFill](evidence/touch-hover.png)。
- 其他关键 Dialog、Focus、滚动、快放截图在各 `evidence/<kind--slug>/` 目录。每条结果包含其实际实现文件 SHA-256，便于核对后续修改。

## 失败项与修复经过

保留首轮及后续原始失败记录，没有以最终成功覆盖历史文件：first-run-results.json / first-run.log、second-run-results.json / second-run.log、extended-first-run-results.json、extended-second-run-results.json、final-surface-first-results.json。测试脚本问题和产品问题分开处理。

1. 首页多个 iframe 并发加载触发 ERR_INSUFFICIENT_RESOURCES，改为同页复用实际组件，后续目录与各实例均无严重控制台错误。
2. 抽屉内容在高视口不足以滚动，补足长内容后沿原路径通过。某次收尾脚本读 wheel 后立即断言 0，是异步滚动尚未完成，改为等待真实 scrollTop 变化。
3. Toast 首轮悬停零高度定位容器，后续又试图悬停被遮挡的旧通知。核对几何与 elementFromPoint 后，以前项展开为真实路径；移动中的命中检查使用实际坐标与展开完成后矩形，未使用 force 点击。动态高度、撤销、关闭、拖走和展开无重叠均已通过。
4. 搜索 drawer 实际命中 3 条，其中包含 functional-motion 的组件范围；测试原预期 2 条与全量索引冲突，已据实际登记纠正。装饰旋转反例有意让目标持续运动，等待结束后验证任务状态；推荐例仍检查快速反向。
5. 开发热更新曾打断补充会话，错误记录显示元素 detached 与页面重新导航。其后全部收尾与补充验收移到稳定静态产物，不再边改源码边测同一页面。
6. Vaul 为贴边抽屉提供的 ::after 延伸层盖住悬浮间距。仅对本案例关闭该伪元素，实际右侧 5px 处命中遮罩，正面、反面和对照路径重验通过。
7. onDrag 每帧 setState 触发父树重渲染，导致拖动中 transform 不断重置为旧停靠值。排查证据 [修复前日志](snap-diagnosis.log) 与 [修复后日志](snap-after-fix.log)。移除调试读数的逐帧状态更新后，长距离慢放从高档 140px 顶部回落至低档 490px，原始鼠标和触摸路径均重验通过，没有改上游包。

第 8 条额外提供关闭停靠点后的独立阈值对照。相同 240px、约 1320ms 慢拖，在 .15 阈值关闭，在 .65 阈值保留；没有将任一数值直接定义为错误。真实输入记录见 threshold-results.json。

## 未验证、待确认与兼容性边界

- **Toast 后台隐藏暂停：NOT_TESTED。** 真实 headed Chrome 切换到别的标签页、最小化自有窗口后，document.visibilityState 仍为 visible，无法触发真实 document.hidden 分支。保留 pauseWhenPageIsHidden 实际配置与安装源码证据，未模拟 visibilitychange，也未将该分支写成 PASS。因而 Toast 保持 DEMO_VERIFIED，而非 VERIFIED。
- 原始 10 条规则仍为 pending。Demo 运行通过不代替人工设计审查。设计偏好、参数和适用范围需要在目标产品语境下判断。
- `facing-agents-and-designers` 本次两次访问仍不可用，保留原始章节定位；新增页面校准实现与具体参数为工程推导，不声称重新核实了原作者全文。Refactoring UI 的历史 403 本次未重现，已能读取相关公开章节，补充核验独立记录，未修改原始 public-index 或失败记录。
- 真实 iOS 惯性滚动、系统软键盘、VoiceOver、Safari、Firefox 未执行。Chromium 原生触摸输入不是实机证明。
- 无帧率、GPU 合成、内存基准及 WCAG 全面审计结论。构建有客户端依赖 use-client 指令提示与大于 500KB chunk 提示；构建成功，无阻塞错误；性能规模仍需在未来全量建设时评估。
- 没有尚缺的本地案例或占位源码；后台隐藏分支是明确的验收缺口，不隐藏在完成率中。未执行真实业务发布、发信或供应商调用；演示的保存、撤销、发布只改变本地页面状态。

## 数据保护与停止检查

原始文件 SHA-256：`845e6fd6e4efe479ca17d03ccded08b2f697286fd857909ae715083b1ba90701`。收尾重新读取外部源文件与本地快照均一致；全部原始关联保持不变。校验器确认授权前 10 个原始 ID 与实际知识单元一致，共 10 个 manifest，没有第 11 条单元。146 条剩余知识只保留 NOT_IMPLEMENTED 索引。

`pnpm validate` 检查来源快照、ID、kind、证据等级、审核状态、完整原始记录、原始关联、路径、示例 ID 和范围；`pnpm build` 输出可部署的本地静态产物 dist。运行方法见 [README](../README.md)，机器读取步骤见 [reading-protocol](../catalog/reading-protocol.md)。没有初始化不存在的 Git 仓库，没有托管发布。

本批停止于以上交付，不开始后续知识；后台隐藏分支的环境限制与原始规则的人工审核随报告移交。
