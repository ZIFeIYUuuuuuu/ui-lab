# UI Lab 组件库

在仓库根目录运行 `pnpm install --frozen-lockfile` 和 `pnpm workbench`，打开[组件展厅](http://127.0.0.1:5783/components/)。也可以用 `pnpm dev` 启动，在终端输出的地址后加 `/components/`。

展厅与工作台共用 [registry.json](registry.json)。每行以 `id` 和 `manifest` 定位组件，布尔值 `featured` 控制是否精选。组件目录存放实现、清单和演示，`_shared/` 提供共享舞台。

## 三步入库

1. **放入实现。** 在 `components/<category>/<slug>/` 放入源码和 `demo.html`。React 组件可参考[纸飞机发送按钮](button/paper-plane-send/demo.html)调用 `mountReactDemo`。
2. **填写清单。** 按 [Schema](../schemas/component-item.schema.json) 写 `component.json`。必填 `id`、`category`、`name`、`zhName`、`summary`、`source` 和 `files.entry`。`id` 等于 `<category>/<slug>`，`category` 取下表的品类 ID。文件路径相对组件目录，大小写须一致，`files.demo` 默认指向 `demo.html`。
3. **登记并验收。** 运行 `pnpm sync:components && pnpm validate:components`。在展厅和独立演示页分别试用主要操作，检查键盘、窄屏和关闭后的状态。

## 来源与场景

- `source` 必填 `type`、`upstreamName` 和 `license`。直接复用或移植源码用 `open-source`，参考现有交互自行实现用 `replicated`，独立创作用 `original`。
- 有上游时，用 `upstreamUrl` 链到具体版本的源文件，在 `notes` 说明沿用部分、改动和离线限制。引入上游代码时保留完整许可及版权声明，将 `LICENSE` 加入 `files.files`。可参考[验证码输入框的复刻说明](input/el-clerk-otp/component.json)。
- 可选 `scene` 声明主场景，`scenes` 声明非空且不重复的场景数组。可选值为 `ai-image`（AI 生图）、`ai-video`（AI 生视频）、`ai-chat`（AI 对话与 Agent）、`indie-landing`（品牌独立站）、`editorial`（科普与阅读）、`micro`（通用微交互）。
- 展厅和工作台[共用场景规则](_shared/scenes.js)。两项同时填写时按 `scene`、`scenes` 顺序合并去重，工作台显示首个场景，展厅可在每个声明的场景找到该组件，「全部」只计一次。未声明时按目录名、组件 ID 与中文名推断，无法匹配时归入通用微交互。

## 对账与校验

| 命令 | 行为 |
| --- | --- |
| `pnpm sync:components --check` | 只读比对 `components/*/*/component.json` 与索引，排除 `_shared/`。缺项、过期记录、ID 或路径不匹配时返回非零。 |
| `pnpm sync:components` | 保留已有顺序和精选状态，修正能唯一确定的 ID 或路径，清理已删除项，按路径追加新项。默认精选，可加 `--unfeatured`。有变更才原子替换索引，重复 ID 或冲突会阻止写入。 |
| `pnpm validate:components` | 复查双向登记、清单结构、品类、文件、依赖和知识引用。文件必须是组件目录内的普通文件，不允许符号链接、绝对路径或 `..`。 |
| `pnpm build` | 生成项目静态产物 `dist/`。组件演示通过开发服务验收，构建不代替对账和交互检查。 |

## 5 大板块 · 27 个标准品类

完整机器可读定义见 [categories.json](categories.json)：

| 板块 | 包含品类 |
| --- | --- |
| **一、基础交互控件（7）** | `button`、`tabs`、`input`、`select`、`toggle`、`slider`、`badge-avatar` |
| **二、浮层、反馈与导航（7）** | `drawer`、`dialog`、`toast`、`popover-menu`、`tooltip`、`command`、`navigation` |
| **三、内容展示与业务区块（6）** | `card`、`gallery`、`toolbar`、`data-list`、`empty-loading`、`hero` |
| **四、交互动效与过渡机制（3）** | `shared-transition`、`gesture-physics`、`scroll-reveal` |
| **五、审美、材质与创意微交互（4）** | `liquid-glass`、`cursor-pointer`、`generative-canvas`、`signature-micro` |

## 依赖红线

1. 组件源码禁止引入 `antd`、`@mui/*`、`@mantine/*`、`@ionic/*` 等重型 UI 框架。
2. 可采用无样式原语或单功能库，如 `@radix-ui/*`、`react-aria-components`、`@floating-ui/react`、`motion`、`cmdk`、`sonner`、`embla-carousel-react`、`@dnd-kit/*`、`@tanstack/*`。也可用原生 WebGL2、Canvas 2D 或 CSS。
3. 颜色、圆角、字号、间距、阴影与动效曲线优先使用 [tokens.css](tokens.css) 中的 `--ui-*` 变量。

## 选品与命名铁律

- 禁止凭空编造无出处的伪艺术 Demo，包括黑白同心圆、抽象条纹版画、FORM STUDIES 和 PLATE 01。
- 每个入库组件必须对应明确的成熟开源库或真实优秀产品交互，并在组件清单中记录参考来源。
- component.json 的 zhName 必须是直白的组件名，禁止使用「工作日志」「新建项目」「馆藏预览」等虚构的演示场景标题。
