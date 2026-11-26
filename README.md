# UI Lab

UI Lab 是面向前端项目的设计工作台。产品方向是通过本地 Codex 分析项目，结合设计知识与组件资源生成候选方案，让用户预览、比较，并批准要应用的改动。

P1 已打通 Web、Local Agent 和 Codex App Server。配对后可授权一个项目目录，在 Projects 里只读查看项目画像、路由、组件和 Design Tokens。设计知识地图在 /design-knowledge，精选交互展厅在 /components。

## 设计决策规范与 Skills

UI Lab 使用 Design Constitution V2 作为项目级设计决策规范：

- [设计决策宪章](docs/DESIGN_CONSTITUTION.md)
- [八大设计领域与跨领域规范](docs/design-constitution/README.md)
- [Design Decision Record 模板](docs/DESIGN_DECISION_RECORD.md)
- [设计知识地图与来源状态](docs/DESIGN_KNOWLEDGE_MAP.md)
- [交互配方引擎](docs/INTERACTION_RECIPE_ENGINE.md)
- [ui-lab-interaction-design Skill](.agents/skills/ui-lab-interaction-design/SKILL.md)
- [ui-lab-art-direction Skill](.agents/skills/ui-lab-art-direction/SKILL.md)
- [ui-lab-visual-critic Skill](.agents/skills/ui-lab-visual-critic/SKILL.md)
- [ui-lab-design-loop Skill](.agents/skills/ui-lab-design-loop/SKILL.md)
- [ui-lab-design-review Skill](.agents/skills/ui-lab-design-review/SKILL.md)
- [设计审查示例报告](docs/design-reviews/README.md)
- [视觉质量迭代流程](docs/VISUAL_QUALITY_LOOP.md)
- [Visual Critic 首轮试验说明](docs/design-reviews/VISUAL_CRITIC_FIRST_TRIAL.md)

### 可移植的通用 Skills

另有一个可导出的通用 Skill 包，包含 Art Director、Visual Critic 和 Design Loop，不依赖 UI Lab：

- [Universal Frontend Design Skills](universal-frontend-design-skills/README.md)
- [架构](universal-frontend-design-skills/docs/ARCHITECTURE.md)
- [安装说明](universal-frontend-design-skills/docs/INSTALLATION.md)

## 本地运行

需要 Node.js 24.9+ 和 pnpm 10.34.9。

~~~sh
pnpm install
pnpm dev
~~~

默认打开 http://127.0.0.1:3000。可用 pnpm dev --port 4196 覆盖端口。Component Lab 位于 /component-lab。按 Ctrl+K 或 ⌘K 可搜索工作区页面。

~~~sh
pnpm agent --help
pnpm agent doctor
pnpm agent serve
~~~

保持 Agent 终端运行，在 Web 的 Local Agent 页面输入一次性配对码。进入「项目」，授权包含 package.json 的绝对目录，再点击「扫描项目」。真实 Codex 分析依赖本机安装和文件式登录，静态扫描报告保留在本机会话中。

## 工程文档

- [产品方向](docs/PRODUCT_DIRECTION.md)
- [架构](docs/ARCHITECTURE.md)
- [路线图](docs/ROADMAP.md)
- [组件注册表](docs/COMPONENT_REGISTRY.md)
- [开发与测试](docs/DEVELOPMENT.md)
