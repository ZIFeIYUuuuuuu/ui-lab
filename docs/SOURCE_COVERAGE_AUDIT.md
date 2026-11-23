# P2-5.2.4 来源覆盖审计

## 基线 d9720e7

以固定树和官方组件导航交叉核对六个来源。官方数量指本次范围内能匹配到真实 React 渲染和运行时导出的公开入口。发现量包含另行排除的工具、示例入口或待审授权项。源码读取、授权状态和预览是独立维度。浏览器 API 重新计算基线为 127 条登记、110 条可读、17 条仅元数据、53 个站内预览。49 个可读条目和 4 个仅元数据条目已有预览，所以 74 个待预览为 61 个可读加 13 个仅元数据。原创 Drawer 不计入 Registry。

| 来源 | 官方核验 | 发现 | 登记 | 可读 | 仅元数据 | 可预览 | 待预览 | 特殊授权登记 | 付费 | 待核实入口 | 官方覆盖 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| shadcn-ui | 63 | 67 | 40 | 24 | 16 | 12 | 28 | 0 | 该固定公开目录无付费记录 | 0 | 63.5% |
| radix-ui | 30 | 59 | 25 | 25 | 0 | 6 | 19 | 0 | 该固定公开目录无付费记录 | 0 | 83.3% |
| base-ui | 37 | 37 | 26 | 26 | 0 | 21 | 5 | 0 | 该固定公开目录无付费记录 | 0 | 70.3% |
| magic-ui | 75 | 79 | 20 | 20 | 0 | 7 | 13 | 0 | 范围外，数量未核定 | 0 | 26.7% |
| motion-primitives | 33 | 34 | 13 | 12 | 1 | 4 | 9 | 0 | 该固定公开目录无付费记录 | 0 | 39.4% |
| cult-ui | 129 | 134 | 3 | 3 | 0 | 3 | 0 | 0 | 该固定公开目录无付费记录 | 0 | 2.3% |

已核验的 367 个公开组件中，240 个基线尚未登记。可复跑采集直接检查固定树、源码渲染、运行时导出和 LICENSE。完整清单及源码 SHA-256 见[机器可读审计](../knowledge/component-libraries/discovery/source-audits.json)。条目中的目录、包、演示文件计数是定位证据，只有组件身份核验通过才进入分母。固定提交的文档和当前官网可能有版本差异。

```sh
pnpm --filter @ui-lab/component-registry discover
pnpm --filter @ui-lab/component-registry discover --source=cult-ui
```

## 六个来源的缺失组件

### shadcn/ui

官方组件文档中的 Radix、Base、React Aria 实现合并，优先 Radix。 固定版本 `f50887ae68d0fdcbfbe86b57be08af94a4c88a68`。仓库中有 11 个 Registry 入口或条目文件和 2298 个按演示路径识别的文件，未见 Storybook 配置。 [固定目录](https://github.com/shadcn-ui/ui/tree/f50887ae68d0fdcbfbe86b57be08af94a4c88a68) [官方文档](https://ui.shadcn.com/docs/components/radix) [许可证](https://github.com/shadcn-ui/ui/blob/f50887ae68d0fdcbfbe86b57be08af94a4c88a68/LICENSE.md)

缺失 23 个。`attachment`, `bubble`, `button-group`, `chart`, `code-block`, `combobox`, `drawer`, `field`, `input-group`, `item`, `kbd`, `label`, `marker`, `message`, `message-scroller`, `native-select`, `questionnaire`, `sidebar`, `spinner`, `tabs`, `toast`, `tooltip`, `trace`。

排除或待核对 `data-table`（文档、组装指南或上下文工具）, `date-picker`（文档、组装指南或上下文工具）, `direction`（文档、组装指南或上下文工具）, `typography`（文档、组装指南或上下文工具）。

### Radix UI

官方 Primitives Components 列表和固定工作区，包含明确标注的 Preview。 固定版本 `eb3a2b7091293e27df8f9ba906632d8daa3d81a3`。仓库中有 0 个 Registry 入口或条目文件和 76 个按演示路径识别的文件，有 Storybook 配置。 [固定目录](https://github.com/radix-ui/primitives/tree/eb3a2b7091293e27df8f9ba906632d8daa3d81a3) [官方文档](https://www.radix-ui.com/primitives/docs/components) [许可证](https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/LICENSE)

缺失 5 个。`aspect-ratio`, `form`, `one-time-password-field`, `password-toggle-field`, `toggle-group`。

排除或待核对 `accessible-icon`（内部包、打包入口或官方 Utilities）, `announce`（内部包、打包入口或官方 Utilities）, `arrow`（内部包、打包入口或官方 Utilities）, `collection`（内部包、打包入口或官方 Utilities）, `compose-refs`（内部包、打包入口或官方 Utilities）, `context`（内部包、打包入口或官方 Utilities）, `direction`（内部包、打包入口或官方 Utilities）, `dismissable-layer`（内部包、打包入口或官方 Utilities）, `focus-guards`（内部包、打包入口或官方 Utilities）, `focus-scope`（内部包、打包入口或官方 Utilities）, `id`（内部包、打包入口或官方 Utilities）, `menu`（内部包、打包入口或官方 Utilities）, `popper`（内部包、打包入口或官方 Utilities）, `portal`（内部包、打包入口或官方 Utilities）, `presence`（内部包、打包入口或官方 Utilities）, `primitive`（内部包、打包入口或官方 Utilities）, `radix-ui`（内部包、打包入口或官方 Utilities）, `roving-focus`（内部包、打包入口或官方 Utilities）, `slot`（内部包、打包入口或官方 Utilities）, `use-callback-ref`（内部包、打包入口或官方 Utilities）, `use-controllable-state`（内部包、打包入口或官方 Utilities）, `use-effect-event`（内部包、打包入口或官方 Utilities）, `use-escape-keydown`（内部包、打包入口或官方 Utilities）, `use-is-hydrated`（内部包、打包入口或官方 Utilities）, `use-layout-effect`（内部包、打包入口或官方 Utilities）, `use-previous`（内部包、打包入口或官方 Utilities）, `use-rect`（内部包、打包入口或官方 Utilities）, `use-size`（内部包、打包入口或官方 Utilities）, `visually-hidden`（内部包、打包入口或官方 Utilities）。

### Base UI

固定文档 Components 清单，根实现和发布包清单交叉核对。 固定版本 `35fb3007e948750601045d5b88404f5f49646b61`。仓库中有 0 个 Registry 入口或条目文件和 566 个按演示路径识别的文件，未见 Storybook 配置。 [固定目录](https://github.com/mui/base-ui/tree/35fb3007e948750601045d5b88404f5f49646b61) [官方文档](https://base-ui.com/react/components) [许可证](https://github.com/mui/base-ui/blob/35fb3007e948750601045d5b88404f5f49646b61/LICENSE)

缺失 11 个。`alert-dialog`, `drawer`, `field`, `fieldset`, `form`, `input`, `meter`, `otp-field`, `separator`, `toast`, `toggle-group`。

### Magic UI

固定官方 Components 文档与同版免费实现。外部 Pro、独立站点及品牌复刻另计。 固定版本 `b0b2e4974b1b68cd5278277c6837a27736e20c3a`。仓库中有 5 个 Registry 入口或条目文件和 179 个按演示路径识别的文件，未见 Storybook 配置。 [固定目录](https://github.com/magicuidesign/magicui/tree/b0b2e4974b1b68cd5278277c6837a27736e20c3a) [官方文档](https://magicui.design/docs/components) [许可证](https://github.com/magicuidesign/magicui/blob/b0b2e4974b1b68cd5278277c6837a27736e20c3a/LICENSE.md)

缺失 55 个。`animated-circular-progress-bar`, `animated-grid-pattern`, `animated-theme-toggler`, `avatar-circles`, `backlight`, `bento-grid`, `code-comparison`, `comic-text`, `confetti`, `cool-mode`, `dia-text-reveal`, `dither-field`, `dot-pattern`, `dotted-map`, `file-tree`, `flickering-grid`, `floating-3d-particles`, `glare-hover`, `globe`, `glyph-matrix`, `grid-pattern`, `hero-video-dialog`, `hexagon-pattern`, `highlighter`, `icon-cloud`, `interactive-hover-button`, `kinetic-text`, `lens`, `light-rays`, `line-shadow-text`, `morphing-text`, `neon-gradient-card`, `noise-texture`, `orbiting-circles`, `particles`, `pixel-image`, `pointer`, `progressive-blur`, `pulsating-button`, `rainbow-button`, `retro-grid`, `ripple-button`, `scroll-based-velocity`, `scroll-progress`, `shiny-button`, `smooth-cursor`, `spinning-text`, `striped-pattern`, `terminal`, `text-3d-flip`, `text-animate`, `tweet-card`, `typing-animation`, `video-text`, `warp-background`。

排除或待核对 `android`（品牌外观与素材权利待独立核验）, `index`（目录首页）, `iphone`（品牌外观与素材权利待独立核验）, `safari`（品牌外观与素材权利待独立核验）。

### Motion Primitives

固定主站 docs 与 components/core；按文章对应实现收录。 固定版本 `120f64f6ca60348e251f929e9c81f11ccbe45eda`。仓库中有 1 个 Registry 入口或条目文件和 0 个按演示路径识别的文件，未见 Storybook 配置。 [固定目录](https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda) [官方文档](https://github.com/ibelick/motion-primitives#readme) [许可证](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/LICENCE.md)

缺失 20 个。`accordion`, `carousel`, `cursor`, `dialog`, `disclosure`, `dock`, `glow-effect`, `image-comparison`, `in-view`, `morphing-popover`, `progressive-blur`, `scroll-progress`, `spinning-text`, `text-morph`, `text-roll`, `text-shimmer-wave`, `tilt`, `toolbar-dynamic`, `toolbar-expandable`, `transition-panel`。

排除或待核对 `installation`（安装指南）。

### Cult UI

固定官方 Components 文档与同版免费实现。外部 Pro、独立站点及品牌复刻另计。 固定版本 `d71b1428b811c2779d46ea41b7ef8c9f9c9991c2`。仓库中有 4 个 Registry 入口或条目文件和 145 个按演示路径识别的文件，未见 Storybook 配置。 [固定目录](https://github.com/nolly-studio/cult-ui/tree/d71b1428b811c2779d46ea41b7ef8c9f9c9991c2) [官方文档](https://www.cult-ui.com/docs/components) [许可证](https://github.com/nolly-studio/cult-ui/blob/d71b1428b811c2779d46ea41b7ef8c9f9c9991c2/LICENSE.md)

缺失 126 个。`agent-suggest-card-stack`, `ai-blob-warp`, `ai-instructions`, `analytics-chart`, `bg-animate-button`, `bg-animated-fractal-grid`, `bg-image-texture`, `bg-media`, `border-beam-button`, `border-beam-card`, `border-beam-input`, `canvas-fractal-grid`, `choice-poll`, `circuit-board`, `code-block`, `collab-avatar`, `collab-toolbar`, `color-picker`, `copy-button`, `cosmic-button`, `cutout-card`, `direction-aware-tabs`, `distorted-glass`, `dither-image`, `dock`, `dynamic-island`, `edge-blur`, `expandable`, `expandable-screen`, `family-button`, `family-drawer`, `feature-carousel`, `feature-poll`, `feature-sticky-section`, `feature-voting`, `file-icons`, `floating-panel`, `fluid-ai-workloads`, `fluted-glass`, `folded-card`, `gateway-endpoint-illustration`, `gateway-route-illustration`, `gateway-svg-illustration`, `globe`, `gradient-button-group`, `grid-beam`, `halo-badge`, `halo-button`, `halo-card`, `halo-dropzone`, `halo-field`, `halo-input`, `halo-notification`, `halo-progress`, `halo-search`, `halo-segmented`, `halo-select`, `halo-switch`, `halo-tabs`, `halo-toast`, `halo-toggle-group`, `hero-color-panels`, `hero-dithering`, `hero-heatmap`, `hero-liquid-metal`, `hero-static-radial-gradient`, `hover-video-player`, `illustration-card-grid`, `illustration-comment-bubble`, `illustration-cursor`, `illustration-fluid-rendering`, `illustration-globe-vercel`, `illustration-graph`, `intro-disclosure`, `kanban-board`, `lightboard`, `loading-carousel`, `logo-carousel`, `marketing-feature-code`, `marketing-hero-analytics`, `merging-bubbles`, `metal-button`, `minimal-card`, `mock-browser-window`, `morph-surface`, `neumorph-button`, `neumorph-eyebrow`, `onboarding`, `organic-button`, `organic-card`, `organic-card-small`, `pixel-heading-character`, `pixel-heading-word`, `pixel-paragraph-words`, `pixel-paragraph-words-inverse`, `poll-widget`, `popover`, `popover-form`, `prompt-composer`, `prompt-library`, `rolling-number`, `security-checkpoint`, `shader-lens-blur`, `shadow-card`, `side-panel`, `sortable-list`, `speech-bubble`, `squiggle-arrow`, `stripe-bg-guides`, `svg-bands`, `svg-shapes`, `svg-shapes-animated`, `tabs-illustration-vercel`, `terminal-animation`, `text-animate`, `text-gif`, `texture-button`, `texture-overlay`, `three-d-carousel`, `timer`, `toolbar-expandable`, `tweet-grid`, `typewriter`, `vote-tally`, `wizard-expandable`, `youtube-video-player`。

排除或待核对 `apple-iphone-17-pro`（品牌外观与素材权利待独立核验）, `apple-keyboard`（品牌外观与素材权利待独立核验）, `apple-pro-display-xdr`（品牌外观与素材权利待独立核验）, `apple-watch-ultra`（品牌外观与素材权利待独立核验）, `mac-screen`（品牌外观与素材权利待独立核验）。

## 扩充后的覆盖入口

在 `/libraries` 查看登记、源码、预览和质量。官方分母逐项以固定目录证据为准。每个库的详情提供登记清单、未登记及待预览入口、排除证据和独立复扫。复扫固定已登记提交，返回当前比较结果。更新持久 Registry 需单独运行增量采集。

## P2-5.2.5 目录和授权复扫

下表是固定版本的目录范围。站内预览、质量和收录状态由 [组件审计 API](http://127.0.0.1:3000/api/component-curation) 与组件库页面动态提供。

| 来源 | 范围和许可 |
| --- | --- |
| shadcn/ui、Radix UI、Base UI | 固定目录的 MIT，保留组件级依赖与源码审阅结果。普通输入、选项和导航归入基础参考。 |
| React Bits | 固定公开导航 219 项，皆能对应 Demo 与实现路径。逐项补录公开安装清单中的 npm 及 Registry 依赖声明。MIT + Commons Clause，站内保持源码仅元数据。Blur Text 和 Threads 演示采用独立作品。 [固定目录和依赖声明](https://github.com/DavidHDev/react-bits/blob/701a8acc34f718b305d1ff0cc7d4700df0e1f1c9/public/r/registry.json) [固定许可](https://github.com/DavidHDev/react-bits/tree/701a8acc34f718b305d1ff0cc7d4700df0e1f1c9) |
| Animate UI | 固定目录 85 个入口，84 个公开组件身份已核验，已登记条目采用 Commons Clause。普通交互封装留在索引。 [官方仓库](https://github.com/imskyleen/animate-ui/tree/9873c628afdcdb030e74dc2930774a2aa473bd39) |
| Magic UI | 固定公开目录 75 项通过核验，公开组件适用 MIT。付费区块和模板使用独立 Pro 授权。Dock 保留固定哈希与 MIT 告示。 [公开组件](https://magicui.design/docs/components/dock) [Pro](https://pro.magicui.design/docs/installation) |
| Motion Primitives | 固定目录 33 项通过核验，MIT。Morphing Dialog 的上游依赖仍受读取门槛约束。 [固定仓库](https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda) |
| Cult UI | 固定目录 134 个入口，129 项通过核验，5 个品牌外观和素材入口继续待授权复核。官网当前标注更多公开组件，变化尚未进入固定快照。 [公开目录](https://www.cult-ui.com/docs/components) |
| Aceternity UI | 官方目录分别列出免费组件、Pro 组件和区块。3D Card Effect 与 Spotlight 作为可验证的公开演示引用接入。条款限制素材和源码再分发。Wobble Card、Background Beams、Infinite Moving Cards 和导航效果留作研究，付费区块排除。 [官方目录](https://ui.aceternity.com/ai-recommendations) [许可](https://ui.aceternity.com/licence) |

本次使用固定提交树重新运行 React Bits、Animate UI、Magic UI、Motion Primitives 与 Cult UI 的扫描。已有条目的核验状态与许可摘要一致。仓库口径按固定版本计算。官网新增条目需要按新版本重新核验。

| 候选 | 审查决定 |
| --- | --- |
| Hover.dev | 公开页有导航、3D、卡片等类别。免费与商业区样本的分发授权待细查，保留外部研究。 [官方目录](https://www.hover.dev/components) |
| Animata | 官方公开动效目录，仓库候选许可 MIT。留待组件级选择，优先有别于已收录库的动画。 [官网](https://animata.design/) |
| Eldora UI | 动画与区块目录，部分展示模式和 Magic UI 接近，包级授权及唯一实现待确认。 [官网](https://www.eldoraui.site/) |
| Origin UI | 官网现转至 coss ui，采用 Base UI。原 Origin 路径和当前产品需要分别核对许可，现阶段保留为参考。 [官网](https://originui.com/) |
| Kibo UI | Color Picker、Dropzone、Gantt 和 Kanban 具备独立输入或工作流价值，留作高级组件候选。 [官网](https://www.kibo-ui.com/) |
| React Aria | 仓库 Apache-2.0，交互语义和无障碍优先。表格、日期与复杂选择值得单测。 [官网](https://react-aria.adobe.com/) |
| Mantine | 仓库 MIT，通用组件多，复杂输入和组合模式可作参考。 [官网](https://mantine.dev/) |
| HeroUI | 免费与 Pro 分离，仓库许可 Apache-2.0，组件级授权与成熟场景待核验。 [官网](https://heroui.com/) |
| Park UI | 仓库 MIT，当前官网主推 Ark UI、Panda CSS，对照基础设计系统。 [官网](https://park-ui.com/) |
