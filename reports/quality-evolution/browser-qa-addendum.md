# Browser QA 独立操作补录

使用冻结候选 4（端口 5205，首页 SHA-256 为 `d1f1042e4617e29acac21328b3f563f34193e2ffd33cac86c30850e2aaf331c6`），由本机 Chrome 执行。所有操作使用产品加载的真实组件，触摸拖动通过 Chrome 的原生输入管线执行。

- 前 20 条重新执行推荐、反面和 Comparison 两侧，各完成相应的状态检查，80 项通过。[操作证据](evidence/independent/qa-candidate4-first-twenty/all.json)
- 64 个重做单元的 Comparison 两侧重新执行各条设计任务，128 项通过。[操作证据](evidence/browser-qa-candidate4-comparison/results.json)
- 40 个从候选 2 延续的 JSX 实现也操作 Comparison 两侧，80 项通过。筛选时核对两候选的实现路径、非 CSS 实现内容和示例组件文件。[结果目录](evidence/browser-qa-candidate4-legacy-comparison/)
- 动效专项 Comparison 回放 26 项通过，覆盖按压后移出、点赞与撤回、切换时输入、反向起点、点击与拖动、触摸和减弱动态。初跑的四次触屏失败来自测试把作用域包装对象传给要求 Page 的 CDP 工厂。重新绑定真实 Page 并重新执行后通过，初跑结果保留。[初跑](evidence/browser-qa-candidate4-motion-comparison/results.json) · [复跑](evidence/browser-qa-candidate4-motion-comparison-rerun/results.json)

合并以上证据及候选 4 的色彩、空态和发布任务专项记录，156 条知识均可定位到推荐及反面在 Comparison 中的真实操作。逐条路径见 [机器可读明细](browser-qa-addendum.json)。操作覆盖用于说明试过哪些路径，独立评分仍以 Reviewer 的记录为准。

## 移动端连续操作与未决问题

在 390 × 844 Chrome 移动环境中回放三个 Comparison。Vaul 分支案例的慢速拖动使推荐面板停靠 62%，反面跳过缺失的中间点并停靠 90%。初次复跑时第二扇面板还在入场，手势起点偏离实际把手。等待浏览器实际动画完成后，正常与减弱动态下均可拖动、取消并重新用键盘选择分支，Escape 归还按钮焦点。阅读停点案例在正常与减弱动态下也验证了触摸打开、键盘来回切换和焦点回归。[初始结果](evidence/browser-qa-candidate4-mobile/results.json) · [纠正起点后的复测](evidence/browser-qa-candidate4-mobile-rerun/results.json)

Sonner 推荐在正常动效下仍有未决问题。两侧分别添加 3 条与 1 条，推荐快速展开、折叠、再次展开，立即点击「检查通知位置」会报告「展开后仍有重叠」。真实动画结束后，三个包围盒已分开，提示仍停在原值。再次点击则立即显示「展开后分开排列」。减弱动态中首次检查显示正确。两侧队列始终隔离，键盘关闭推荐通知后另一侧数量维持 1。[测量结果](evidence/browser-qa-candidate4-mobile-rerun/results.json) · [正常动效录屏](evidence/browser-qa-candidate4-mobile-rerun/isolated-stacks-no-preference.webm)

## 额外入口与作用域复核

第 469 个入口为独立的抽屉阈值 Comparison。同速度慢拖 240 px，15% 阈值关闭，65% 阈值保持开启。此前 156 条双侧操作覆盖统计以每条的主 Comparison 为单位，这次回放给额外入口补上现场操作。[额外入口结果](evidence/browser-qa-candidate4-extra-comparison/results.json)

旧操作复用测试接收侧栏定位器，由真实页的「推荐实现」或「反面实现」节选择本次控件。额外复核在同一弧形排字页面填写不同文字，两个 SVG 的可访问标签分别保留各自输入，推荐 SVG 有一个 `textPath`，反面为零。[作用域证明](evidence/browser-qa-candidate4-scope-proof/results.json)

Sonner 开发版的快速切换已复测。点击测量后直接等待，普通与减弱动效下皆自动给出稳定后读数。再发起测量并立即折叠，上一次读数未覆盖切换通知。两个队列的通知数仍保持隔离。正式候选待复测。[开发版严格复测](evidence/browser-qa-toast-after-dev/results.json)

## 冻结候选 6 复测

候选 6 使用端口 5207，首页 SHA-256 为 `1924022e171a989b8ed0f087d4032d8ea248e374f0ff1d777f9c90d10d7b4710`。逐条比较候选 4 与候选 6 的 manifest 已登记实现文件及示例源码，133 条登记文件字节一致，23 条至少有一份变更。该比对覆盖登记路径，并未将站点全局 CSS 视为单元实现。

候选 6 的 23 条变更都重新操作真实 Comparison 两侧。17 条通过 34 次操作，预约条目在 390px 触摸和键盘操作下验证冲突提示、焦点定位、改时恢复，剩余 5 条通过 10 次操作。最后 5 条测试初跑的两次动效读数失败来自 locator 同时命中明确的状态段与隐式状态角色的 `output`。收窄选择到实际任务状态段后，在同一构建重新完成全部 10 项。[17 条](evidence/browser-qa-candidate6-changed-comparison/results.json) · [预约](evidence/browser-qa-candidate6-reservation/results.json) · [5 条初跑](evidence/browser-qa-candidate6-late-comparison/results.json) · [5 条复跑](evidence/browser-qa-candidate6-late-comparison-retest/results.json)

Sonner 的候选 4 状态滞后在冻结候选 6 上复测通过。两种动态偏好各完整回放一次。快速开合后只点击一次检查，自动等待动画稳定并显示正确的排列结果。检查中再次折叠时，旧检查未覆盖折叠状态提示。队列数量维持 2 与 1，截图和录像均保留。[冻结复测](evidence/browser-qa-toast-candidate6/results.json)
