# 真实浏览器验收进度

使用本机 Chrome 158.0.8127.37，访问分开保存的生产构建。阶段基线与候选 1 都有 625 条可达与挂载结果，覆盖 156 个详情、469 个独立示例入口。详情检查了标题、文章、源码选择和实际案例内容。独立入口检查了 HTTP、知识 ID、变体、有内容的案例、无页面异常与失败资源。[基线路由](routes-baseline.json) · [候选 1 路由](routes-candidate-1.json)

第一次遍历的脚本对同一文档内的 Hash 跳转错误要求新的 HTTP 响应，产生 152 条误报。脚本现在分别记录网络导航与同文档导航，且两者仍要求真实标题、正文与案例。重新比对基线得到 625 / 625。

候选 1 的 390px Chrome 触屏与减弱动态环境验证六类筛选、空结果恢复、组件命中、文内跳转、准确复制源码、快速切换与重放、展开导航的 14 次 Tab 和 Escape 返回。独立 Reviewer 另行验证了移动导航缺陷与修正。[移动工作台检查](evidence/candidate-1/workbench-checks.json) · [录屏](evidence/candidate-1/mobile-workbench.webm) · [独立验收](independent-acceptance-report.md)

加载覆盖只回答入口是否能打开。它不能证明交互分支完整、知识间对照有区分度或某条规则通过独立验收。改写中的案例和全量触屏、反向、取消、性能证据需在对应冻结构建上继续合并。


## 候选 4 与回归证据

同一冻结目录打开了桌面和 390px 触屏减弱动态环境下的所有 625 个入口，两次均无路由检查失败。128 次改写案例的推荐及反例操作全部通过。独立的 12 次出版评审操作覆盖推荐、反面及并排两侧，判据包括恢复退出条目、保留实际控件尺寸、已读布局位移和快速反向起点偏差。

[桌面入口](routes-candidate-4-desktop.json) · [窄屏入口](routes-candidate-4-mobile.json) · [128 个改写案例操作](evidence/candidate-4/implementation/results.json) · [出版评审](evidence/publication-candidate-4/publication-checks.json)

原先 20 条单位的行为回归在候选 1 完成 82 项检查。候选 2 的 66 条未改案例完成 264 项阶段复跑。候选 4 的色彩、状态和空态证据覆盖 51 项推荐、反例和并排操作。每份报告与各自构建对应。最终验收需要独立 Reviewer 对证据有效性及是否满足规则逐项判定。

[前十条回归](candidate-1-phase-1.json) · [后十条回归](candidate-1-phase-2.json) · [66 条回归](evidence/candidate-2/unchanged/) · [色彩与状态](evidence/color-experiments-candidate-4/results.json) · [空态](evidence/empty-experiments-candidate-4/results.json)


## 最终冻结构建

候选 8 用 Chrome 实际加载 625 个入口，桌面与 390px 触屏减弱动态配置各通过 625 项。工作台四条操作链通过，后期整改六条规则的正、反和并排共通过 18 个入口操作。文章单元和示例源码与冻结构建逐文件校验，未发现待复验的内容差异。

[桌面检查](routes-candidate-8-desktop.json) · [窄屏检查](routes-candidate-8-mobile-final.json) · [工作台](evidence/final-workbench/workbench-checks.json) · [最终整改](evidence/iteration-4-candidate8/results.json) · [独立裁决](independent-final-adjudication.json)
