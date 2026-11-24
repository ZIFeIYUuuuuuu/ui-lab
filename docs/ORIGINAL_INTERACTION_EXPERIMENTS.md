# 阶段三进度 · 原创实验与精选展厅

在 `/experiments` 同时操作 A/B 方案。两侧共享任务、内容和视口，交互状态各自独立。实验作品标记为 `UI_LAB_ORIGINAL`，保留设计依据、参数、取舍、实现和适用边界。预览使用同一个 B 方案实现。进入精选仍由现有来源、许可、质量和 Chromium 行为门禁决定。

## 展厅进度

本批达到 24 件精选作品，含 16 条 Registry 作品、2 个官网参考和 6 个原创实验。站内预览覆盖 24/24，Level 2 有 6 件，Level 3 有 18 件。完整组件索引继续保留 670 条 Registry 记录。 [实时策展与许可证数据](http://127.0.0.1:3000/api/component-curation)距离本阶段验收下限还有 24 项原创实验和 156 件精选作品。

## 本批实验

| 实验 | A / B | 浏览器证据 |
| --- | --- | --- |
| 共享选区 | 各按钮独立填色 / 同一色面跟随指针和焦点 | 背景节点身份、正反方向位移、离组后保留选择、375 px 触屏和减少动态 |
| 原点感知浮层 | 面板居中缩放 / 实际锚点定向缩放 | A/B 计算原点、左右方向、Escape 归焦、快速重开及减少动态 |
| 错时增删清单 | 高度和透明度同步 / 退出先淡再收缩 | 同一 65 ms 时点两侧的实际高度、透明度和截图；键盘后续焦点 |
| 可恢复的空结果 | 通用空提示 / 区分首次与筛选无结果 | 实际恢复、按键、两侧状态隔离和窄屏 |
| 可取消的长按确认 | 两步点击 / 可取消的 650 ms 长按及替代入口 | 早释放、真实进度变化、计时确认及键盘替代 |
| 可展开的通知层 | 平铺 / 重叠并显式展开 | 计算层矩阵、展开、逐条关闭、按键和减少动态 |

各实验页面链接回统一知识地图的设计条目。Shared HoverFill 另有可通过 MCP 检索的配方，包含作者章节、状态机、实现和测试。所有原始实现位于 [实验源码](../apps/web/src/app/experiments/samples.tsx)，浏览器步骤和截图采样位于 [Chromium 脚本](../tests/e2e/original-experiments.spec.ts)。

## 外部来源

React Bits 当前免费目录包含 217 条，分布为文字 33、动效 38、组件 48、微交互 34、背景 64。目录中的 217 个 ID 都已在原 Registry 中。每条以官方行为说明派生二次核查标签。Evil Eye 和 Flying Button 是目录之外的两条历史 Registry 记录。目录初筛、公开 Demo 观察与既有精选分开记录。[目录盘点](../knowledge/component-libraries/research/react-bits-public.json) · [官方免费目录](https://reactbits.dev/get-started/index)

本轮按 `frontend-recreation` 的证据流程检查了 Card Swap、Swipe Toast、Warm Tooltip 与 Scroll Expand 的公开演示。前两项已观察到定时换位或释放后消失。后两项只定位了演示和可操作区域，具体时间轴仍待核实。站内已有通知堆和相邻提示的相关模式，需要先判断新候选的设计差异。许可判断以具体来源和允许的使用方式为依据。React Bits 的 Commons Clause 限制直接复制、移植和受限组件的再分发。独立实现是否构成实质移植须逐项判断。[React Bits 许可](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)

Magic UI 的 Animated Beam 使用固定仓库的 MIT 源码，已核对原文件 SHA-256 并保留许可通知。UI Lab 的例子使用本地的音轨、字幕、图层与归档节点。用户选择后改写 SVG 路径，关闭动效后仍可读出当前流向。[官方演示](https://magicui.design/docs/components/animated-beam) · [固定源文件](https://github.com/magicuidesign/magicui/blob/b0b2e4974b1b68cd5278277c6837a27736e20c3a/apps/www/registry/magicui/animated-beam.tsx) · [本地 MIT 通知](../apps/web/src/app/component-preview/upstream/magic-ui.LICENSE.txt)

## 性能验证口径

```sh
node tests/evaluation/original-experiments.mjs
```

脚本从 1440 × 950 的 Chromium 新页面按方案操作，每次取连续 55 个帧间隔，输出 P95、最大间隔及长任务。结果用于找出局部主线程或绘制异常。样本量、浏览器和机器固定，页面流量和终端设备需要单独复测。展厅继续使用可见区域的 iframe 加载与自动动效预算。在 1440 × 960 的一次 Chromium 回归中，列表 DOM 约 384 ms 就绪，首个实时预览约 643 ms 就绪，逐项访问 24 张卡约 3311 ms。首次挂载 6 个 iframe，峰值 9 个，离开展厅后归零，观测窗记录 0 个长任务。

### 本机 Chromium 样本

| 实验 | A P95 | B P95 | A 最大 | B 最大 |
| --- | ---: | ---: | ---: | ---: |
| 共享选区 | 18.6 ms | 18.7 ms | 18.8 ms | 33.3 ms |
| 原点感知浮层 | 18.6 ms | 17.9 ms | 33.3 ms | 18.7 ms |
| 错时增删清单 | 18.7 ms | 18.7 ms | 33.3 ms | 33.4 ms |
| 可恢复的空结果 | 18.3 ms | 18.7 ms | 18.7 ms | 18.8 ms |
| 可取消的长按确认 | 17.5 ms | 18.6 ms | 17.9 ms | 18.7 ms |
| 可展开的通知层 | 18.2 ms | 18.6 ms | 18.7 ms | 18.7 ms |

12 组采样均未观察到长任务。个别样本有约 33 ms 的帧间隔，单次结果不足以判定一侧在更广泛设备上的性能优势。触屏模拟和减少动态效果已覆盖适用用例，真机与其他浏览器仍需验证。

本批 TypeScript、生产构建通过，Vitest 114 项通过。Chromium 全量 57 项通过、1 项真实 Codex 授权用例跳过。最后一次小范围界面调整后，知识地图与实验专项复跑 10 项全通过。

阶段三尚未达到 30 个原创实验与 180–220 件作品的验收范围。
