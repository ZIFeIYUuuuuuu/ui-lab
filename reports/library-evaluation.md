# 实现方案与开源核验

核验日期：2026-12-01。实际版本及许可证原文见 `catalog/library-registry.json` 和 `libraries/`；依赖精确锁定于 pnpm-lock.yaml。官方文档与实际安装源码同时核对，不能只凭候选库名称判断已集成。

| 实际方案 | 实际用处 | 选择原因与代价 | 相比候选方案 |
|---|---|---|---|
| Radix Dialog 1.1.15 / MIT | 操作层级确认区、快捷搜索、触发点 Dialog | 已有标题、描述、焦点管理和关闭机制；视觉与 WAAPI 由本地组件管理 | 自写所有焦点与遮罩逻辑成本更高，未采用；未安装第二套 Dialog 库 |
| Vaul 1.1.2 / MIT | 悬浮 Drawer、滚动拖拽仲裁 | API、停靠点、滚动祖先判断在安装源码中真实存在；可直接研究原作者实现 | 自写手势容易遗漏惯性和滚动祖先；上游 README 明确 unmaintained，不将历史库当成未来维护承诺 |
| Sonner 2.0.7 / MIT | 堆叠 Toast | 真实动态高度、展开、滑动移除、计时暂停，保留上游 License | 不用手写通知管理重现其复杂度；反例仅用本地绝对定位演示具体遮挡问题 |
| 原生 Web Animations API | 任务步骤与 Dialog 起点 | 单次插值、可取消、无额外动画依赖 | Motion / GSAP 对本批简单单层过渡没有必要收益，未安装也未声称集成或完整核验 |
| 原生 CSS transition / ::before | HoverFill 与 CSS 填充 | transform/位置插值与内容分层，可直接迁移 | CSS 不解决独立组件状态管理；本地 React 只负责目标几何和语义状态 |
| CSS 自定义变量 | 真实页面 Token 校准 | 在同一个页面观察多组件，不依赖主题库 | 没有把孤立按钮的样式面板冒充完整设计语言治理 |

官方参考：

- [Radix Dialog 文档](https://www.radix-ui.com/primitives/docs/components/dialog) / [官方 GitHub](https://github.com/radix-ui/primitives)
- [Vaul API](https://vaul.emilkowal.ski/api) / [官方 GitHub](https://github.com/emilkowalski/vaul)
- [Sonner Toaster 文档](https://sonner.emilkowal.ski/toaster) / [官方 GitHub](https://github.com/emilkowalski/sonner)
- [Codrops 指定 commit 参考](https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/css/base.css)：用于确认 ::before 与 transform 思路；本地实现为原创，没有下载文章图片或视频。

维护核验边界：Radix 仓库 API 返回未归档及 lastPush；随后 GitHub API rate limit 阻止了其余仓库的最新提交查询。Vaul 与 Sonner 的官方 README 和 License 仍通过 raw.githubusercontent.com 成功读取。库登记明确保留此限制，没有伪造提交日期。安装版本并不等于最新版本；本批刻意固定可重复运行的实际版本。

无障碍与性能边界：焦点、Esc、reduced-motion、触屏替代在本地浏览器实测；不宣称通过 WCAG 全面审计。没有对 GPU 合成、帧率或内存做性能基准，不以 transform 的使用推断零成本。真实 iOS 软键盘、VoiceOver、Safari 和 Firefox 不在 Chromium 验收结论内。

来源补充：Refactoring UI 的历史 403 在本次 Web 访问中未重现，现能读取相关公开章节。原始失败记录和 public-index 值未覆盖，新增复核单独记录在 source-access-checks.json。设计语言维护文章本次仍无法访问，保持待确认。
