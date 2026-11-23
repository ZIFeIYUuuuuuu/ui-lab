# UI Lab Preview Engine

最新的内联覆盖和验收数据见 [组件预览覆盖矩阵](PREVIEW_COVERAGE_MATRIX.md)。下文记录站内预览首次接入时的基线。

探索器页和详情入口使用同一份 PreviewDefinition。可用条目默认在独立 iframe 中运行。iframe 保持不透明源，允许本地脚本和表单交互事件。预览文档禁用连接、表单导航、对象和嵌套框架，且不加载本地代理会话。官方链接放在来源区。

| 分类 | 组件数 | 来源与验证 |
| --- | ---: | --- |
| UPSTREAM_SOURCE | 3 | shadcn/ui Card、shadcn/ui Button、Magic UI Magic Card。用 Registry 校验固定提交、源码哈希与许可文件，随仓库保留 MIT 原告示。仅调整导入路径以接入现有运行时，展示样式和示例内容由 UI Lab 提供。 |
| UI_LAB_RECREATED | 1 | shadcn/ui Dialog。项目内独立实现，Registry 源码权限仍为仅元数据。 |
| UNAVAILABLE | 15 | Registry 有许可的源码，组件和依赖尚未全部接入隔离运行时。每条记录保留官方文档和已有 Demo 参考，标明缺失的站内行为验收。 |

## 已安装 Skill

在仓库及用户的 `.agents/skills`、`~/.codex/skills` 和 Codex 插件缓存中扫描候选。发现 `frontend-recreation`（从浏览器、录屏和截图提取可验证的动效行为）与 `aragakey-perspective`（根据公开案例辅助界面设计、实现与走查，路径为 `~/.codex/skills/aragakey-perspective/SKILL.md`）。采用 `frontend-recreation`，读取完整 Skill 和 `references/frame-analysis.md`。Skill 文件为 `/Users/zifeiyu/.codex/skills/frontend-recreation/SKILL.md`。观察、测量和验证使用 Playwright Chromium 的鼠标、键盘、窄屏、触摸模拟、截图和浏览器动画 API。

## Dialog 对照记录

| 行为 | 公开演示观察 | UI Lab 实现 |
| --- | --- | --- |
| 初态与触发 | 关闭时只显示触发按钮。点击、Enter 和窄屏触摸模拟均可打开。 | 使用真实按钮和浏览器原生模态。 |
| 进入与视觉 | 面板居中，背景模糊，进入动画 API 报告约 100 ms。两次截图的瞬时面板宽度约为 376 px 与 340 px。 | 淡入和轻微缩放，100 ms 为本地参数，最大宽度 384 px。文案、配色、资料示例由 UI Lab 提供。 |
| 焦点与重复交互 | 初始焦点在第一个输入框。Escape 关闭后回到触发按钮；再次打开与关闭成功。 | 显式聚焦第一个字段，Tab 两端循环，支持 Escape、关闭、取消及再次打开。 |
| 内容与退出 | 输入后关闭并重新打开，未提交的编辑已重置。退出动画采样没有得到可信时长。 | 保存仅更新 iframe 内示例状态。退出缓动采用本地 CSS 选择。 |
| 可访问性与性能 | 真机、其他浏览器以及其他官方演示变体待验证。 | Chromium 验证窄屏触摸、键盘和减少动态效果。动画采用 opacity 与 transform，模糊层保持固定。 |

[公开 Dialog Demo](https://ui.shadcn.com/docs/components/radix/dialog)

本机 Chromium 在站内 Desktop 预览中连续执行 8 次 Enter 打开与 Escape 关闭。PerformanceObserver 在交互采样期间记录到 0 个至少 50 ms 的长任务。采样时面板宽约 382 px，iframe 视口为 850 px，父页面无法读取 iframe document。该结果仅覆盖这次桌面测试。

新的独立实现经公开演示取证、开发与验收后加入预览清单。浏览器消费已经登记的本地实现，未接入条目显示对应的证据缺口。
