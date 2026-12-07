# 开源资源调研

核验日期为 2026-12-02。版本优先取实际消费包的 npm latest tag。源码型资源以正式发行、稳定标签或默认分支的 Git SHA 定位。维护信息包含归档状态、最近推送和默认分支提交日期中能核实的字段。一些官方许可证位于 Git 默认分支。已装版本与当前候选稳定版分别记录。

[机器注册表](../../libraries/registry.json) · [已装依赖及版本](../../catalog/library-registry.json) · [基线 Chromium 实际操作](library-baseline-chromium/results.json)

## 采用与边界

- 现有 Radix UI、Floating UI、Sonner 和 Vaul 的推荐入口在真实 Chromium 回放。Radix 检查模态焦点和退出归还，Floating UI 检查 390px 下定位及回焦，Sonner 检查三条通知的展开和撤销，Vaul 检查停靠切换和关闭。

- Motion 的 npm latest 为 14.14.0，发布于 2026-11-13。canary 是 15.0.0-alpha.0。14.14.0 的运行入口依赖同版本 framer-motion，实际发布包含 MIT 文本。已读发布包内 use-spring 和 AnimatePresence 的运行源码。最终接入状态以实际 Demo、浏览器结果和验收为准。 [版本](https://registry.npmjs.org/motion/latest) · [Spring API](https://motion.dev/docs/react-use-spring) · [Presence API](https://motion.dev/docs/react-animate-presence)

- GSAP 一般网站、应用与商业用途由免费标准条款涵盖。面向与 Webflow 视觉动画构建能力竞争的无代码工具存在用途限制，条款也列出专有标识和特定逆向限制。 [标准授权](https://gsap.com/community/standard-license/)

- React Bits 许可允许将作品用于网站、应用和产品，限制组件本身的销售、再授权和分发。独立工具、音效、生成物及托管服务还有各自边界。此次不复制组件源码。 [完整许可](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)

## 27 项资源

### UI UX Pro Max

设计与 Agent 规范 · v2.15.0 · MIT · 研究参考

设计系统生成命令和行业、色板、排版资料用于比较设计约束。 仓库规则适合作为研究输入。具体结论仍要通过界面操作复核。

适用条目为 `principle/calibrate-design-language`。

[仓库](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · [官方文档](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill#installation) · [版本证据](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/releases/tag/v2.15.0) · [许可](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/LICENSE)

### Taste Skill

设计与 Agent 规范 · v2.5.1 · MIT · 研究参考

查看 README 中的安装、技能变体与设计约束。 审美默认值需要和 Fieldnotes 的现有品牌与真实任务逐项对照。

适用条目为 `principle/map-emil-agents-with-taste-2`。

[仓库](https://github.com/Leonxlnx/taste-skill) · [官方文档](https://github.com/Leonxlnx/taste-skill#readme) · [版本证据](https://github.com/Leonxlnx/taste-skill/releases/tag/v2.5.1) · [许可](https://github.com/Leonxlnx/taste-skill/blob/main/LICENSE)

### Impeccable

设计与 Agent 规范 · 4.12.1 · Apache-2.0 · 研究参考

查看巡检命令和针对 UI 反模式的设计词汇。 CLI 输出仅可用于筛查，交互、对比度和阅读性仍需要浏览器证据。

适用条目为 `quality-rule/book-active-nav`、`quality-rule/book-theme-contrast`。

[仓库](https://github.com/pbakaus/impeccable) · [官方文档](https://impeccable.style/) · [版本证据](https://registry.npmjs.org/impeccable/latest) · [许可](https://github.com/pbakaus/impeccable/blob/main/LICENSE)

### Emil Kowalski Skills

设计与 Agent 规范 · 无独立稳定发行，按上游提交追踪 · MIT · 研究参考

阅读 animate、review-animations 的角色及官方技能示例。 技能层负责选择时长与曲线，运行层由实际组件与浏览器负责。

适用条目为 `principle/map-emil-good-vs-great-animations-3`、`principle/map-emil-train-your-judgement-9`。

[仓库](https://github.com/emilkowalski/skills) · [官方文档](https://github.com/emilkowalski/skills#readme) · [版本证据](https://github.com/emilkowalski/skills/commit/cdc447ac47ade70daa931b5134a56f9ba0b26e95) · [许可](https://github.com/emilkowalski/skills/blob/cdc447ac47ade70daa931b5134a56f9ba0b26e95/LICENSE)

### Penpot

设计工具 · 2.19.5 · MPL-2.0 · 研究参考

查看 design systems 指南中的组件库以及 Design Tokens。 独立协作与设计工具适用于原型和交接，嵌入 Demo Lab 会引入独立运行环境。

适用条目为 `principle/book-defer-detail`、`principle/map-wxad-2023-5`。

[仓库](https://github.com/penpot/penpot) · [官方文档](https://help.penpot.app/user-guide/design-systems/) · [版本证据](https://github.com/penpot/penpot/releases/tag/2.19.5) · [许可](https://github.com/penpot/penpot/blob/develop/LICENSE)

### shadcn/ui

组件源码分发 · 4.23.1 · MIT · 研究参考

Dialog 文档和 registry 工作流用于比较源码所有权、原语和设计系统边界。 CLI 版本对应分发工具，复制入项目的组件需逐文件复核和维护。当前 Demo 已使用底层 Radix。

适用条目为 `principle/map-wxad-shadcn-3`、`recipe/contextual-dialog`。

[仓库](https://github.com/shadcn-ui/ui) · [官方文档](https://ui.shadcn.com/docs/components/dialog) · [版本证据](https://registry.npmjs.org/shadcn/latest) · [许可](https://github.com/shadcn-ui/ui/blob/c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7/LICENSE.md)

### Tailwind CSS

样式系统 · 4.3.5 · MIT · 本轮不引入

查看移动优先断点、容器断点示例，以及 v4 响应式变体。 项目现有 CSS 已覆盖布局和响应式，整体迁移会改变样式依赖、构建和可带走代码。

适用条目为 `quality-rule/book-responsive-width`、`recipe/book-form-spacing`。

[仓库](https://github.com/tailwindlabs/tailwindcss) · [官方文档](https://tailwindcss.com/docs/responsive-design) · [版本证据](https://registry.npmjs.org/tailwindcss/latest) · [许可](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE)

### Radix UI

可访问组件原语 · 1.3.1 · MIT · 现有依赖

Dialog.Root、Trigger、Content、Portal、onOpenAutoFocus、onCloseAutoFocus 和 Esc 行为。 测试对话框打开时的初始焦点、结束后回到实际入口，并验证跨原语和自定义入口。

适用条目为 `technique/dialog-primitive-focus`、`recipe/contextual-dialog`。

[仓库](https://github.com/radix-ui/primitives) · [官方文档](https://www.radix-ui.com/primitives/docs/components/dialog) · [版本证据](https://registry.npmjs.org/@radix-ui/react-dialog/latest) · [许可](https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/LICENSE)

### Lucide

图标 · 1.85.0 · ISC（lucide-react）、Feather 来源图形另有 MIT 声明 · 本轮不引入

Lucide React 的独立组件导入、size 与 strokeWidth。 个别图标可优先复用现有资产。后续采用时检查具体图标及继承 Feather 的声明。

适用条目为 `principle/book-asset-size`、`principle/book-enrich-defaults`。

[仓库](https://github.com/lucide-icons/lucide) · [官方文档](https://lucide.dev/guide/packages/lucide-react) · [版本证据](https://registry.npmjs.org/lucide-react/latest) · [许可](https://github.com/lucide-icons/lucide/blob/main/LICENSE)

### Motion

动效与手势 · 14.14.0 · MIT · 计划接入

useSpring 跟踪独立 motion value。AnimatePresence 按键管理退出，layout 负责几何连贯性。 弹簧、布局与在场状态各有职责。速度、位置与减弱动态都需通过真实操作验证。

适用条目为 `principle/map-wxad-trail-3`、`principle/map-emil-good-vs-great-animations-5`、`principle/map-wxad-functional-motion-6`。

[仓库](https://github.com/motiondivision/motion) · [官方文档](https://motion.dev/docs/react-layout-animations) · [版本证据](https://registry.npmjs.org/motion/latest) · [许可](https://github.com/motiondivision/motion/blob/6390e6d2ddde40128258aaa0499587505f008f1e/LICENSE.md)

### Magic UI

组件源码分发 · 无独立稳定发行，按上游提交追踪 · MIT · 研究参考

检查官网的 registry 安装和组件文件分发方式。 组件针对有明确表达目的的营销或装饰场景。装饰性运动需服从既有视觉方向和减弱动态。

适用条目为 `principle/book-background-treatment`、`principle/book-enrich-defaults`。

[仓库](https://github.com/magicuidesign/magicui) · [官方文档](https://magicui.design/docs/installation) · [版本证据](https://github.com/magicuidesign/magicui/commit/1278d872938a718a27fd026da314f3c0f48d85e6) · [许可](https://github.com/magicuidesign/magicui/blob/1278d872938a718a27fd026da314f3c0f48d85e6/LICENSE.md)

### Floating UI

浮层定位 · 0.27.20 · MIT · 现有依赖

useFloating、flip、shift、size、autoUpdate、FloatingFocusManager。 生命周期用 whileElementsMounted 或显式清理，触发侧变化同步箭头，并验证嵌套滚动和容器溢出。

适用条目为 `pattern/adaptive-popover`、`principle/map-wxad-spross-4`。

[仓库](https://github.com/floating-ui/floating-ui) · [官方文档](https://floating-ui.com/docs/react) · [版本证据](https://registry.npmjs.org/@floating-ui/react/latest) · [许可](https://github.com/floating-ui/floating-ui/blob/master/LICENSE)

### Sonner

通知组件 · 2.0.8 · MIT · 现有依赖

Toaster、toast、toast.dismiss、expand、visibleToasts、hover 和 swipe。 多实例用 toasterId 分配消息，并对清理限定实例拥有的通知 ID。

适用条目为 `pattern/stacked-toast`、`pattern/map-emil-building-a-toast-component-4`。

[仓库](https://github.com/emilkowalski/sonner) · [官方文档](https://sonner.emilkowal.ski/) · [版本证据](https://registry.npmjs.org/sonner/latest) · [许可](https://github.com/emilkowalski/sonner/blob/8e4662b39255120b62138312058f5d77c0139a5e/LICENSE.md)

### dnd kit

拖放交互 · 0.5.3 · MIT · 本轮不引入

查阅新 React 包的 PointerSensor、KeyboardSensor 与 DragDropProvider。 适合复杂可排序容器和键盘拖放。现有规则的单轴滑动和三项次序实验无需碰撞及传感器层。

适用条目为 `principle/map-wxad-facing-agents-and-designers-6`、`principle/map-wxad-figma-make-5`。

[仓库](https://github.com/clauderic/dnd-kit) · [官方文档](https://dndkit.com/react/guides/sensors) · [版本证据](https://registry.npmjs.org/@dnd-kit/react/latest) · [许可](https://github.com/clauderic/dnd-kit/blob/ccaf3d583903a5d0b68616310a24aec891ee0d69/LICENSE)

### Recharts

数据图表 · 3.11.3 · MIT · 本轮不引入

ResponsiveContainer、宽高约束和尺寸变化回调。 旋转和惯性实验只用小型轨迹图，SVG 已可表达单个时间序列。表格采用原生语义。

适用条目为 `pattern/map-wxad-bm-3`、`quality-rule/book-table-scan`。

[仓库](https://github.com/recharts/recharts) · [官方文档](https://recharts.github.io/en-US/api/ResponsiveContainer/) · [版本证据](https://registry.npmjs.org/recharts/latest) · [许可](https://github.com/recharts/recharts/blob/273509caefd7fafe7339a42392cb5e67dcf758c5/LICENSE)

### React Spring

弹簧动效 · 10.1.2 · MIT · 候选备选

useSpring、控制器 start、config tension/friction 与 animated 元件。 同一站点控制运行时数量。若 Motion 无法满足弹簧接管，按真实中断轨迹评估这套 API。

适用条目为 `principle/map-emil-good-vs-great-animations-5`、`principle/map-wxad-trail-3`。

[仓库](https://github.com/pmndrs/react-spring) · [官方文档](https://react-spring.dev/docs/components/use-spring) · [版本证据](https://registry.npmjs.org/@react-spring/web/latest) · [许可](https://github.com/pmndrs/react-spring/blob/next/LICENSE)

### AutoAnimate

布局动效 · 0.11.0 · MIT · 本轮不引入

autoAnimate 接管容器直属子节点增删和位置变更。 动效规则的增删方向与透明度延迟需要独立定义，默认布局动画不足以表达该差异。

适用条目为 `principle/map-wxad-functional-motion-6`。

[仓库](https://github.com/formkit/auto-animate) · [官方文档](https://auto-animate.formkit.com/) · [版本证据](https://registry.npmjs.org/@formkit/auto-animate/latest) · [许可](https://github.com/formkit/auto-animate/blob/cdaef5660220f562770f84fec6733a13b97438e8/LICENSE)

### Anime.js

时间轴动效 · 5.0.0 · MIT · 本轮不引入

createTimeline() 的相对时间位置、控制与回放。 适用于多轨脚本动画。本批交互更依赖指针接管和页面状态，无需平行引入第二时间轴引擎。

适用条目为 `technique/map-wxad-interactive-design-in-ai-13`、`principle/map-wxad-conic-gradient-6`。

[仓库](https://github.com/juliangarnier/anime) · [官方文档](https://animejs.com/documentation/timeline/) · [版本证据](https://registry.npmjs.org/animejs/latest) · [许可](https://github.com/juliangarnier/anime/blob/7335a6585502055b8ee85272822d9dafac0f4310/LICENSE.md)

### Lenis

滚动动效 · 1.3.30 · MIT · 本轮不引入

Lenis raf、容器选项、可嵌套预防条件和 destroy。 使用原生站点滚动以保留具设备差异的物理表现和可访问输入。独立实验可单独比较滚动模型。

适用条目为 `technique/map-wxad-scroll-mock-6`、`pattern/map-wxad-drawer-6`。

[仓库](https://github.com/darkroomengineering/lenis) · [官方文档](https://github.com/darkroomengineering/lenis#setup) · [版本证据](https://registry.npmjs.org/lenis/latest) · [许可](https://github.com/darkroomengineering/lenis/blob/7a8fa4f66bf05f0d5691391b1f642ce196ce5ee2/LICENSE)

### Motion Primitives

组件源码分发 · 无独立稳定发行，按上游提交追踪 · MIT · 研究参考

检查公开 registry 和 Cursor/Animated Group 的展示习惯。 原始演示场景和移植目标存在差异，直接调用所需 Motion API 可把运动因果保留在规则中。

适用条目为 `principle/map-wxad-trail-3`、`principle/map-emil-good-vs-great-animations-5`。

[仓库](https://github.com/ibelick/motion-primitives) · [官方文档](https://motion-primitives.com/docs) · [版本证据](https://github.com/ibelick/motion-primitives/commit/120f64f6ca60348e251f929e9c81f11ccbe45eda) · [许可](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md)

### Base UI

可访问组件原语 · 1.9.0 · MIT · 候选备选

Popover.Root、Positioner、Popup、Trigger 和碰撞避让选项。 按实际浮层组合比较。现有 Radix 和 Floating UI 已提供相同场景需要的原语与定位。

适用条目为 `pattern/adaptive-popover`、`recipe/contextual-dialog`。

[仓库](https://github.com/mui/base-ui) · [官方文档](https://base-ui.com/react/components/popover) · [版本证据](https://registry.npmjs.org/@base-ui/react/latest) · [许可](https://github.com/mui/base-ui/blob/master/LICENSE)

### Vaul

抽屉交互 · 1.1.2 · MIT · 保留历史示例

Drawer.Root controlled snapPoints、activeSnapPoint、setActiveSnapPoint 和 closeThreshold。 官方 README 明示不再积极维护。现有版本有可重现实例。新抽屉选型需比较近期维护与输入行为。

适用条目为 `pattern/floating-drawer`、`interaction/drawer-dismiss`、`pattern/map-emil-building-a-drawer-component-10`。

[仓库](https://github.com/emilkowalski/vaul) · [官方文档](https://vaul.emilkowal.ski/) · [版本证据](https://registry.npmjs.org/vaul/latest) · [许可](https://github.com/emilkowalski/vaul/blob/3e97aac6a38e4481bade71d7233ed6002e80f9b0/LICENSE.md)

### GSAP

时间轴与动效 · 3.15.1 · GSAP Standard No Charge License（自定义） · 本轮不引入

gsap.timeline 的时间位置与生命周期以及 Flip、Draggable 和 Inertia 插件。 Standard No Charge 是自定义条款，对与 Webflow 视觉动效构建能力竞争的无代码用途有限制。规则迁移优先选明确的 MIT 方案。

适用条目为 `technique/map-wxad-interactive-design-in-ai-13`、`principle/map-wxad-wxad-21`。

[仓库](https://github.com/greensock/GSAP) · [官方文档](https://gsap.com/docs/v3/GSAP/gsap.timeline()/) · [版本证据](https://registry.npmjs.org/gsap/latest) · [许可](https://gsap.com/community/standard-license/)

### React Bits

组件源码及生成工具 · 无独立稳定发行，按上游提交追踪 · MIT + Commons Clause License Condition v1.0 · 研究参考

查看组件安装与源码分发，识别四种 JS/TS、CSS/Tailwind 变体。 MIT + Commons Clause 限制组件、工具、声音或独立导出物的转售、分发和部分托管用途。知识库目标包括带走组件源码，本轮不转载其组件或工具。

适用条目为 `principle/book-background-treatment`、`technique/map-wxad-svg-liquid-glass-5`。

[仓库](https://github.com/DavidHDev/react-bits) · [官方文档](https://reactbits.dev/get-started/installation) · [版本证据](https://github.com/DavidHDev/react-bits/commit/249231e58bac4a16e209634509ace340beab6e6e) · [许可](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)

### React Aria Components

可访问组件原语 · 1.22.1 · Apache-2.0 · 候选备选

Modal、DialogTrigger、交互状态与从打开到焦点归还的 API。 多种复杂集合交互需要统一原语时有价值。当前职责由 Radix、原生语义和 Floating UI 覆盖。

适用条目为 `recipe/contextual-dialog`、`quality-rule/book-active-nav`。

[仓库](https://github.com/adobe/react-spectrum) · [官方文档](https://react-spectrum.adobe.com/react-aria/Modal.html) · [版本证据](https://registry.npmjs.org/react-aria-components/latest) · [许可](https://github.com/adobe/react-spectrum/blob/main/LICENSE)

### CSS / Web Animations API

浏览器标准 · 按模块版本（CSS Transitions 1、CSS Animations 1、Web Animations 1、View Transitions 1、Pointer Events 3） · W3C 文档许可，浏览器实现许可视各项目而定 · 现有技术

CSS transition/keyframes、Element.animate、Animation.cancel、视图快照与 Pointer Events 捕获。 浏览器功能逐项检测，View Transitions 另设回退。生命周期需要测量反向操作、取消和卸载。

适用条目为 `principle/map-wxad-conic-gradient-6`、`technique/map-wxad-interactive-design-in-ai-13`、`principle/map-wxad-wxad-21`。

[仓库](https://github.com/w3c/csswg-drafts) · [官方文档](https://www.w3.org/TR/web-animations-1/) · [版本证据](https://www.w3.org/TR/web-animations-1/) · [许可](https://github.com/w3c/csswg-drafts/blob/main/LICENSE.md)

### Popmotion

低层运动模型 · 11.0.5 · MIT · 本轮不引入

animate 接受数字或关键帧，提供 spring、decay 和 onUpdate。 适合比较低层物理曲线。Git 默认分支提交年代较久，场景优先由现代 Motion 或现有显式测量实现。

适用条目为 `principle/map-wxad-carousel-3`、`pattern/map-wxad-bm-3`。

[仓库](https://github.com/Popmotion/popmotion) · [官方文档](https://popmotion.io/api/animate/) · [版本证据](https://registry.npmjs.org/popmotion/latest) · [许可](https://registry.npmjs.org/popmotion/latest)
