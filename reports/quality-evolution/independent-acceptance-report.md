# V3 独立验收记录

**候选 8 独立技术验收通过。** 156 条逐条评分为 90–97 分，已验证的范围内没有待处理的 P0 或 P1。最终相同文件指纹和有变更范围的浏览器复验均已核对。下文保留各轮失败、修订和复验过程。用户确认仍待提交。

## IAR-01 · P1 · 排版规则无法分别验收

`principle/book-baseline`、`principle/book-line-height` 和 `principle/book-line-length` 在基线的三种入口中使用同一个阅读字号滑块与同一排印注记。实际按方向键后，三条规则在同一种推荐、反例或对照场景中的字体、宽度和对齐测量完全相同。同一规则的推荐和反例又同时改变列宽、行高、字距、对齐和链接装饰。使用者改变字号时无法把读到的差异归因到该条规则。

整改验收要求分别比较混字号对齐、仅变行距的段落和仅变有效行宽的段落。每一对最好采用同一份内容和相同输入。文章也需对应该次实验，使读者知道保持哪些量不变、实际会看到什么。

[Chrome 基线记录](evidence/independent/5191-5417f3093796/run.json) · [基线录屏](evidence/independent/5191-5417f3093796/interaction.webm)

## IAR-02 · P1 · 移动导航遮住已获焦点的控件

Chrome 158 的 390 × 844 触摸模拟环境中，触按知识导航，连续执行十次 Tab。焦点来到目录正文里的「全部」，此时导航仍展开并覆盖正文。再按 Escape，导航保持展开。用户既看不到当前焦点，也无法从这个焦点直接退出覆盖层。

整改复验需覆盖触按打开、键盘进出导航、Esc 关闭、关闭后的焦点返回和选择规则后的正文焦点。桌面侧栏需保留正常 Tab 顺序。

[操作数据](evidence/independent/mobile-draft/run.json) · [遮挡状态](evidence/independent/mobile-draft/expanded-focus.png) · [操作录屏](evidence/independent/mobile-draft/keyboard.webm)

## 本轮有效改善

桌面候选能从目录搜索进入行宽规则，复制内容与磁盘上的源文件逐字节相同，点击章节导航能将焦点移动到对应 H2。基线也能精确复制，章节导航则在候选出现。候选目录首位抽屉匹配由「动效服务任务」变成「Drawer 视觉层次」，两次都找到 16 条。运行期间候选文件被重建，前段两次案例载入超时待在固定构建复核。以上操作只支持所列路径的观察。

[候选浏览器记录](evidence/independent/5192-6b812fd3467e/run.json) · [候选录屏](evidence/independent/5192-6b812fd3467e/interaction.webm)

## 评分范围

基线分项记录用于优先级评估。独立验收分数仅在对应候选的文章、推荐、反例、对照、代码和真实浏览器证据都核验后签署。基线的三个排版案例在原规则独立性与案例维度存在明确扣分，并受 IAR-01 的 P1 门槛限制。

[机器可读记录](independent-acceptance-report.json)

## 第一轮复验

### IAR-01 · 实验分离已观察到，正文仍待重验

浏览器在开发版分别操作了三个单元的推荐、反例和对照。字基线案例在同为 38px 的标题下得到 `baseline` 与 `center`。行高案例在相同 23px 字号、207px 列宽下记录到 34.5px 与 25.76px 行高。行宽案例在相同 15px 字号、22.5px 行高下测得 450px 与 630px 的独立页面段落宽度。并排视图由实际可用容器决定，反例宽度为 509px。

第一份固定候选的组件已经更新，正文仍引导用户从旧滑块「改变阅读宽度与字号」开始。正文、元数据、来源范围和同构建的独立复现待闭环。原始规则以拉丁字母阅读为背景，当前开发样例使用中文。文章和展示若保留中文，需要说明这是本地对照，字符读数随实际文字与字体变化。

[实际测量](evidence/independent/typography-dev-recheck/run.json) · [操作录屏](evidence/independent/typography-dev-recheck/interaction.webm)

### IAR-02 · 第一份固定候选复验通过

Chrome 在移动视口触按打开导航。14 次 Tab 均停留于该导航及其开关，正文处于 inert 状态。Escape 关闭并返回开关。选择一条规则后焦点进入新正文。再次打开并触按当前目录链接能够关闭。调整到桌面视口后可直接搜索。该复验证明移动导航问题已修复于候选索引 SHA-256 `8084ec1ac94ab062dbb17c880b35efdb0ba72f09d409d48f79b7d9fc619bd226`。

[固定候选复验](evidence/independent/mobile-candidate-1/run.json) · [操作录屏](evidence/independent/mobile-candidate-1/interaction.webm)

## 独立动效复验 · 固定候选 1

`technique/map-emil-great-animations-7`。勾选慢放，使用键盘连续触发三次，两个版本最终到达相同端点。推荐的两个反向起始读数均为 0px，反例独立页为 730px 与 782px，对照内为 348px 与 374px。逐帧位置独立记录在浏览器证据里。触屏和减少动态模式下立即更新端点。候选分数 93，当前所审范围通过。

`interaction/map-wxad-likes-3`。触发并撤回，推荐与反例的票数均从 12 到 13，再回到 12。推荐在撤回时不启动新一代粒子，短退出后移除所有粒子节点。反例在撤回时启动第二代粒子。开启减少动态后仍可用触屏操作投票和撤回，装饰粒子保持为零。文章仍让读者从已被替换的「按下、移出和激活投票按钮」开始，并要求观察一次失败。当前操作只有本地投票和撤回。记为 IAR-03，待同步文章后复验。

两条知识的推荐、反例和并排入口分别在桌面键盘与移动设备模拟中操作，共 12 次浏览器运行。记录无页面脚本异常。候选的运行证据包含会话期间截取的 Chromium 帧位置、实际票数、键盘和触屏操作、截图及录屏。

[浏览器操作数据](evidence/independent/motion-candidate-1/run.json) · [桌面实录](evidence/independent/motion-candidate-1/desktop/motion.webm) · [移动端实录](evidence/independent/motion-candidate-1/mobile-reduced/motion.webm)

## 首批 20 条独立评分 · 固定候选 1

逐条阅读当前文章及实现，分别操作推荐、反例和并排对照中的两侧。共完成 80 条最终试验，20 条各有九项分数和扣分理由。评分区间为 92–97。分数对应候选 1 的所审范围，后续候选仍需核对代码及证据版本。

CSS 悬停填充的首轮反例继承了导航前的指针位置，影响了基准宽度。抽屉的首轮反例在 Vaul 退场卸载前读取可见性。第二次按实际操作先将指针移开，再测宽度，并分别等待反例关闭和推荐案滚回顶端后保持打开。两条知识均复验通过，首轮记录已保留。

[逐条分数及理由](independent-first-twenty-scores.json) · [首轮浏览器证据](evidence/independent/early-units-candidate-1/all.json) · [两项复验](evidence/independent/early-units-candidate-1-recheck/all.json)

## IAR-04 · P1 · 第二份固定候选中的八组行为复用

在固定候选 2 中操作 18 条规则的 54 个入口。并排入口分别操作两侧，共 72 次。对每组在同一种入口执行相同步骤，所得反馈、受影响字段或几何读数相同。检查了组件入口，组内确实调用同一个场景。共享组件可以保留，需有能单独验证本条规则的正反场景。

| 组别 | 实际任务 | 待验证的区分 |
| --- | --- | --- |
| 批注 | 记录折页批注，再反转对象顺序 | 对象是否命中与讨论如何限定是两套结果 |
| 字体 | 选择 Georgia 并读内容字体 | 宿主联动与选择可读字族各需自己的变量 |
| 提示 | 键盘从原寸到放大，再 Escape | 共用提示外壳与首次出现、切换、离开延迟分别验证 |
| 审美复验 | 切换方案与详情并保存一条文本观察 | 可见证据、设计因果和等节奏中断分别验证 |
| 可操作卡片 | 调到最窄宽度并归档 | 紧凑任务可达性与间距深度属于不同目标 |
| 空白任务 | 创建记录，再用无结果筛选恢复 | 首任务建模、解释状态、可带走模式各有自己的验收 |
| 视觉语言 | 选择出版并保存 | 先定结构与选择人格特征分别比较 |
| 空态质量 | 进入只读，查看状态及可执行项 | 复核多种空态与全套空态实现的任务需要分别覆盖 |

[逐页操作读数及截图](evidence/independent/residual-groups-candidate-2/run.json)。每组目录内含实际操作录屏。修订已陆续写入工作树，须由下一固定候选复核后才能关闭。

### IAR-01 · 候选 2 的行宽对照残留

实际 1280px 独立对照页面把两侧段落都限制为 509px。英文推荐的 54ch 在当前字体计算为约 510px，推荐上限因此未生效。滑块推至末端时两侧首行均为 70 字符。推荐和反面独立页确实存在上限差异。对照入口本身仍需展示差异，后续版本应在可用容器内产生可复核的不同列宽。字基线和行高清晰地区分了单个变量，候选 2 的实际控件与对应文章匹配。

[固定候选记录](evidence/independent/typography-candidate-2/run.json) · [对照截图](evidence/independent/typography-candidate-2/book-line-length-comparison.png)

## 候选 3–5 的复验决策

- **IAR-01 已关闭。** 候选 3 并排入口中英文对照段落的有效宽度为 453.5px 与 509px，首行 63 与 70 个字符。切到中文后首行分别为 30 字与 33 字。候选 5 的原文已与 48ch 的实际实现一致。[实验读数与录屏](evidence/independent/typography-candidate-3/)
- **IAR-03 已关闭。** 候选 3 通过 12 次动效试验。撤回即时完成计数回落，上一批粒子经过短退出后清除；反例会触发第二批。候选 5 的原文用这一序列指导实际操作，联网失败独立说明。[实验读数与录屏](evidence/independent/motion-candidate-3/)
- **IAR-04 已关闭于所列 18 条。** 候选 4 的 54 个入口、72 次操作验证了区别。候选 5 移除了审美组文章遗留的旧共享提示。比如窄栏提示回收对下一条消息造成 0px 与 -51px 位移，等节奏切换测得 0px 与 82px 的输入重定向偏差。[实际逐页读数](evidence/independent/residual-groups-candidate-4/run.json) · [补充实际测量](evidence/independent/residual-groups-candidate-4-detail/run.json) · [18 条独立评分](independent-residual-scorecards.json)
- **IAR-05 已关闭。** 候选 3 上，初次焦点的 Tooltip portal 已有节点但未定位且不可见。候选 4 在初次键盘聚焦即可显示，并通过焦点跨图标、壳体复用和 Escape。首次与毗邻等待的专用案例可见提示，读取到约 352→0ms 与 353→353ms 的反馈。[可见提示复验](evidence/independent/residual-groups-candidate-4-targeted/run.json) · [操作录屏](evidence/independent/residual-groups-candidate-4-targeted/tooltips/interaction.webm)

## IAR-06 · P1 · 其余五条完整案例转发

候选 5 还存在五条规则将早期规则的完整推荐和反例作为自己的产品示例。独立实际操作覆盖各原案与派生规则的推荐、反例和并排两侧。四条的操作及结论分别对应选项浮层、快搜三次、动效须知选择器和长列表直接写入。视图宽度可改变浮层的绝对位置，实际实验仍相同。Drawer 配方只重放早期的浅色项目设置，入口缺少原文提到的窄屏与暗主题层次任务。整改待重新发布，复验需要能从派生规则独立观察其特定机制。

[五组真实操作数据与录屏](evidence/independent/wrapper-pairs-candidate-5/)

到候选 5 为止已签署 43 条逐条评分。前 20 条单元正文、实现及各实例 JSX 已对照候选 1 与 5 的文件指纹，后续候选的站点层调整另行复验。[复核状态及 156 条覆盖表](independent-acceptance-report.json) · [前 20 条源码对照](independent-early-unit-source-alignment.json)


## 候选 8 · 最终独立裁决

使用 Chrome 158.0.8127.37。候选索引 SHA-256 为 `1fa130b1934fb3c6b71dc4ae6ccc480fd5824bd2ec148282281c54fa47519c1b`。主复核覆盖前 70 条及第 90–95 条，《Refactoring UI》专门复核覆盖其余 80 条。评分汇总中的每一项可回到原始评分、实际交互证据和来源对照。含 156 条规则，评分范围 90–97，九个分项齐全。

- **IAR-06 已关闭。** 新增五类独立场景。边缘标签菜单在固定候选 8 测得推荐向上打开且可见面积 100%，反例向下打开且被裁切。切到另一锚点后能实际选择标签，Escape 归还焦点。[浮层复验](evidence/independent/wrapper-rework-candidate-8-alignment/run.json)
- 高频栏目任务在下一帧可继续执行，反例等待视觉收尾。长抽屉的同样 10 次真实指针移动产生推荐 0 次、反例 10 次列表提交。两类时序任务在独立复验中分别得到短动作约 27/128ms、长动作约 13/265ms 的输入反馈与位置收尾读数。反例输入反馈约 563ms。[四种场景的验收](independent-wrapper-scorecards.json)
- 暗色与亮色 Drawer 在 390×667 的短视口均完成实际滚动、保存、重新打开、取消、再次打开及焦点还原。状态没有在取消时落入已保存清单。[候选 8 实测](evidence/independent/book-recheck-candidate-8-drawer/result.json)
- Sonner 的排布测量时机调整后，候选 8 的推荐、反例和并排两侧通过四次实际队列操作。其余被共享源码变更影响的 13 个图像、控件与表格案例，在候选 8 通过 52 次独立实际操作。两轮桌面和窄屏证据按受影响范围记录。[Sonner 并排复验](evidence/independent/toast-compare-candidate-8/results.json) · [专门复核](independent-book-review.md)
- 当前独立技术通过依据包括冻结评分契约、同环境差异、实际操作、截图录屏、原始记录和源文件比对。用户的六项体验目标继续使用原文和独立对照证据，由用户确认体感。[独立裁决](independent-final-adjudication.json) · [逐条审核源文件对照](final-snapshot-source-audit.json) · [用户验收记录](final-100x-acceptance-report.md)
