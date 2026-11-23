# P2-5.2.5 组件收录审计

远程 `ui-lab-v2` 核验为 `d9720e7`，含 127 条 Registry 记录。本地以包含该提交的 `a7e46de` 为执行基线。其扩容提交已登记 670 条。逐条以组件 ID、库固定提交和公开目录核对，670 条均能定位到标记为 verified 的目录项，包含原 127 条。

Registry、知识检索、Recipe 和 MCP 继续按原 ID 读取。淘汰标记作用于精选判断，引用、源码权限与授权证据依然可查。基础控件保留给搜索、设计知识和实现参考。Animate UI 的 GitHub Stars Button 和 Theme Toggler Button 属于已有动效的按钮封装，作为独立展厅候选淘汰。

评分对精选候选逐项评估视觉、交互、动效和使用价值，另计算预览可行性与来源可靠性。未进行交互评估的条目使用目录初筛分，字段 `reviewMethod` 可核对审阅深度。实际展示须同时通过独立价值、固定来源、许可、可运行预览和 Chromium 行为证据门槛。设计取舍仍需用户验收。

质量证据由通过的 Playwright Chromium JSON 报告生成。Level 0 无实现，Level 1 有实现、待专用行为验收，Level 2 已实测核心交互，Level 3 已实测动态变化及关键控制。没有报告证据的预览保留 Level 1。HTTP 状态、文件存在及窄屏冒烟检查单独记录。

## 查阅逐条审计

打开 [完整索引](http://127.0.0.1:3000/components?scope=index)，用「收录状态」查阅基础原语、高级组件、待研究和淘汰清单。完整 [组件审计 JSON](http://127.0.0.1:3000/api/component-curation) 为每条记录提供评分维度、理由、来源定位、Demo、许可、依赖和质量状态。两条官网引用在 `public-demo` 来源中登记。Registry 仍按八个固定 GitHub 仓库计数。

以下命令逐条导出原 127 个 ID 的最新审核结果，保留它们的证据及收录理由。

```sh
curl -fsS http://127.0.0.1:3000/api/component-curation > /tmp/ui-lab-curation.json
node --input-type=module - <<'JS'
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const baseline = JSON.parse(execFileSync("git", ["show", "d9720e7:knowledge/component-libraries/registry.json"], { maxBuffer: 16 * 1024 * 1024 }));
const audit = JSON.parse(readFileSync("/tmp/ui-lab-curation.json", "utf8"));
const ids = new Set(baseline.components.map(({ id }) => id));
const rows = audit.entries.filter(({ id }) => ids.has(id));
if (rows.length !== ids.size) throw new Error("基线 ID 未完整核对");
console.log(JSON.stringify(rows, null, 2));
JS
```

使用 JSON 的 `summary` 读取当前计数，`entries` 按 `curation.curationStatus` 筛选对应清单。Bg Media 与 Dither Image 为待研究。有指针反馈的 Spotlight 留在背景特效。Checkbox、Checkbox Group、Meter、普通 Tabs 和 Navigation Menu 在基础原语。导航精选展示带距离放大和状态选择的 Dock。
