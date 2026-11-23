# P2-5.2.2 组件扩容与展厅验收

原有 6 个库从 19 条扩至 127 条独立 Registry 记录。采集器在库的固定提交上验证实现文件与许可证，并单独审核组件依赖。所有原有 ID 保留。

| 来源 | 记录 | 可读取源码 | 仅元数据 |
| --- | ---: | ---: | ---: |
| shadcn/ui | 40 | 24 | 16 |
| Radix UI | 25 | 25 | 0 |
| Base UI | 26 | 26 | 0 |
| Magic UI | 20 | 20 | 0 |
| Motion Primitives | 13 | 12 | 1 |
| Cult UI | 3 | 3 | 0 |
| 合计 | 127 | 110 | 17 |

固定提交、逐项许可理由及官方链接记录在 Registry 快照。完整的新增清单见本页末尾。

12 项主要分类为操作 15、卡片 4、浮层 15、导航 10、表单 26、数据展示 5、文字 15、背景特效 6、动效 7、布局 10、反馈 8、滚动与手势 6。既有细分类和查询参数继续支持。

本期复用了现有六库。第二批 React Bits、Aceternity UI、Mantine、HeroUI、Park UI 留在候选清单，尚未逐项审核和导入。Sheet 已进入抽屉细分类。检索验收相应改为验证其准确 ID。

展厅使用五类展示策略。按 39 个站内 Registry 预览计，自动播放 5 个，悬停互动 4 个，入场一次 3 个，直接交互 17 个，基础展示 10 个。独立的 UI Lab 原创 Drawer 不计入 Registry。

自动动效在预览区域至少 45% 可见时运行，同屏最多为 4 个 AUTO 预览分配播放名额。偏离视口 160 px 时销毁 iframe，切换标签页时暂停。播放一次的样例结束后保留最终状态，手动重播可重新触发。悬停和交互样例遵循自身输入语义，精选区使用同一套站内预览。分类导航直接操作可分享的查询参数。

## 新增的 108 个组件

下表每个名称与本行库 ID 组合，例如 `base-ui/accordion`。

| 库 ID | 新增 | 组件 |
| --- | ---: | --- |
| `shadcn-ui` | 36 | `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `calendar`, `carousel`, `checkbox`, `collapsible`, `command`, `context-menu`, `dropdown-menu`, `empty`, `hover-card`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `skeleton`, `slider`, `sonner`, `switch`, `table`, `textarea`, `toggle`, `toggle-group` |
| `radix-ui` | 22 | `accordion`, `alert-dialog`, `avatar`, `checkbox`, `collapsible`, `context-menu`, `dropdown-menu`, `hover-card`, `label`, `menubar`, `navigation-menu`, `popover`, `progress`, `radio-group`, `scroll-area`, `select`, `separator`, `slider`, `switch`, `toast`, `toggle`, `toolbar` |
| `base-ui` | 23 | `accordion`, `autocomplete`, `avatar`, `checkbox`, `checkbox-group`, `collapsible`, `combobox`, `context-menu`, `menu`, `menubar`, `navigation-menu`, `number-field`, `popover`, `preview-card`, `progress`, `radio-group`, `scroll-area`, `select`, `slider`, `switch`, `tabs`, `toggle`, `toolbar` |
| `magic-ui` | 17 | `animated-beam`, `animated-list`, `animated-shiny-text`, `aurora-text`, `blur-fade`, `dock`, `hyper-text`, `interactive-grid-pattern`, `marquee`, `meteors`, `number-ticker`, `ripple`, `shimmer-button`, `shine-border`, `sparkles-text`, `text-reveal`, `word-rotate` |
| `motion-primitives` | 10 | `animated-background`, `animated-number`, `border-trail`, `infinite-slider`, `magnetic`, `morphing-dialog`, `sliding-number`, `text-loop`, `text-scramble`, `text-shimmer` |

## Chromium 验收方法

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e --workers=2
pnpm start --port 3000
```

动画测试检查 Border Beam 两帧像素及路径位移发生变化，并验证暂停后截图完全一致。其他断言覆盖渐变位置、Marquee 平移、一次入场的结束与重播、真实鼠标坐标、触摸替代、键盘关闭与焦点归还、减少动态效果、四档列数、源码权限、iframe 故障隔离及回收。截图由 Playwright 写入 `test-results`。官方 Sheet 与 Marquee 的浏览器观察及差异见[预览覆盖矩阵](PREVIEW_COVERAGE_MATRIX.md)。

展厅组件链接关闭自动预取，避免 Chromium 在浏览多个实时预览时同时请求大量详情页面。性能数据为本机 Chromium 1440 × 960、生产构建下的采样。单独跑性能用例可减少并发测试的不确定性。

```sh
pnpm test:e2e tests/e2e/inline-showcase.spec.ts -g '127 Registry entries' --workers=1
```

| 指标 | 单独运行展厅用例 | 完整 Chromium 回归，双 worker |
| --- | ---: | ---: |
| 127 条进入 DOM | 488 ms | 701 ms |
| 首个实时预览可见 | 1.02 s | 2.47 s |
| 依次访问 21 个代表预览 | 5.89 s | 9.11 s |
| 首屏 iframe | 6 | 6 |
| 滚动期间 iframe 峰值 | 10 | 10 |
| 首屏同时运行的 AUTO 预览 | 2 | 2 |
| 结束采样时运行的浏览器动画 | 0 | 0 |
| 主页面长任务 | 4 | 14 |
| 离开展厅后 iframe | 0 | 0 |

扩容后的首个实时预览比原 19 条版本的历史本机采样慢。完整回归配置同时运行其他浏览器用例，耗时会受机器负载影响。

类型检查与生产构建通过。Vitest 通过 101 项，跳过 12 项按环境启用的测试。Chromium 通过 24 项，跳过 1 项需要登录本机 Codex 的可选端到端测试。127 条列表与 Magnetic 预览已在 3000 端口通过 HTTP 200 验证。
