import type { DesignAnalysis } from "./schema.ts";

const derived = "PRINCIPLE_DERIVED";

export const qualityNotes: Record<string, DesignAnalysis> = {
  "interaction/hover-fill": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "连续掠过一组同级控件时，各自显隐的底色割裂控件之间的关系。",
      designReasoning: "短距离移动共享背景，使反馈跟着指针从一个目标转至另一个目标。初次进入的轻微偏移交代方向。",
      expectedOutcome: "用户仍能识别当前目标，同时感到这些操作属于一组。",
    },
    tradeOffs: {
      advantages: ["一次只显示一层连续反馈。"], disadvantages: ["隐式按 DOM 父级分组可能覆盖无关控件。"],
      implementationCost: "需要管理进入、跨项、出组、取消，并处理目标几何变化。",
      structuralConstraints: ["同父级且语义同组，或另行设计显式分组。"],
      performanceRisks: ["高频重新测量目标可能引发布局开销。"],
      accessibilityRisks: ["背景层不可接管焦点、指针或触屏反馈。"],
    },
    applicability: {
      suitableScenarios: ["相邻同级按钮、等价卡片或轻量输入控件。"], unsuitableScenarios: ["主次或危险操作混排、独立卡片、无悬停输入。"],
      prerequisites: ["独立的焦点和选中状态。"], componentTypes: ["button", "card", "input"],
      projectConstraints: ["Tabs 可迁移共享几何的思路，选中指示器由激活状态驱动。"],
    },
  },
  "pattern/adaptive-popover": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "弹层需要越过滚动裁切，又要在锚点移动时保留空间关系。",
      designReasoning: "把渲染层与坐标计算分开，再用翻转、侧移和尺寸限制处理不同方向的溢出。",
      expectedOutcome: "在嵌套滚动和窄视口下保持入口、箭头与可读内容的关系。",
    },
    tradeOffs: {
      advantages: ["减少裁切，长内容仍可访问。"], disadvantages: ["翻转可能改变下一步视线路径。"],
      implementationCost: "处理祖先滚动、测量、碰撞、尺寸反馈和卸载清理。",
      structuralConstraints: ["明确可用定位边界和最小可读尺寸。"],
      performanceRisks: ["对所有关闭的弹层持续测量会增加开销。"],
      accessibilityRisks: ["Portal 之后仍需正确的可访问关系、键盘入口和关闭后的焦点策略。"],
    },
    applicability: {
      suitableScenarios: ["日期选择器、长名单、可交互的辅助内容。"], unsuitableScenarios: ["长任务流程、交互空间不足的窄视口。"],
      prerequisites: ["可跟踪的锚点与经过测量的边界。"], componentTypes: ["popover"],
      projectConstraints: ["普通 Dropdown 可共用定位算法，菜单语义和方向键行为需独立设定。"],
    },
  },
  "pattern/stacked-toast": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "多个反馈快速到达时，旧项会被重排，用户也可能来不及阅读。",
      designReasoning: "堆叠压缩占用，展开保留阅读路径。过渡可重定向，隐藏标签页暂停计时。",
      expectedOutcome: "反馈可以连续到达和撤除，用户仍能识别、展开或关闭各项。",
    },
    tradeOffs: {
      advantages: ["有限屏幕内可显示连续反馈。"], disadvantages: ["堆叠时部分正文暂不可见。"],
      implementationCost: "协调进入、展开、倒计时暂停、拖拽、离场与移除。",
      structuralConstraints: ["按 ID 保持项的身份，展开时基于各项实际高度。"],
      performanceRisks: ["同一帧中重复测量和写入会冲击快速入列。"],
      accessibilityRisks: ["仅靠悬停展开会排除键盘与触屏。批量播报可能打断读屏。"],
    },
    applicability: {
      suitableScenarios: ["连续保存或提交反馈。"], unsuitableScenarios: ["阻塞错误、必须读完或确认的信息。"],
      prerequisites: ["可关闭或查看的重要消息有持续可达的路径。"], componentTypes: ["toast"],
      projectConstraints: ["测试快速连发、变高内容、切标签页和拖出元素后的释放。"],
    },
  },
  "interaction/drawer-dismiss": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "一条下拉手势可能意味着继续滚动，也可能意味着拖动面板。",
      designReasoning: "用滚动边界和短暂冷却交接手势；用距离及释放速度区分复位、停靠和关闭。",
      expectedOutcome: "避免惯性滚动到顶就误关，仍保留熟悉的甩动关闭路径。",
    },
    tradeOffs: {
      advantages: ["保留自然滚动和下拉退出。"], disadvantages: ["冷却对极快的刻意下拉有延迟。"],
      implementationCost: "处理滚动祖先、阈值、速度、取消、输入键盘以及焦点。",
      structuralConstraints: ["内容滚动与面板位移是独立层。"],
      performanceRisks: ["在长内容上每帧修改继承性变量可能触发后代重算。"],
      accessibilityRisks: ["保留明确关闭控件，拖动或动画不可成为唯一途径。"],
    },
    applicability: {
      suitableScenarios: ["移动端需要原生感的表单或分档浏览。"], unsuitableScenarios: ["主要交互本身依赖纵向手势，或误关会丢数据。"],
      prerequisites: ["按目标设备测量滚动与指针冲突。"], componentTypes: ["drawer"],
      projectConstraints: ["关闭阈值由项目实测；背景缩放可省略以满足动效和性能约束。"],
    },
  },
  "principle/executable-design-judgment": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "形容词和数值孤立出现时，Agent 难以判定在新情境中该用哪条规则。",
      designReasoning: "先写意图和状态变化，再给有边界的参数、反例及观察得到的验收标准。",
      expectedOutcome: "同一规则既能指导执行，也能解释何时应当走静态回退。",
    },
    tradeOffs: {
      advantages: ["可对同一交互做 A/B 走查，评审结论可以回写。"], disadvantages: ["模板过细会把样例参数固化。"],
      implementationCost: "维护规则条件、正反例、预览和版本记录。",
      structuralConstraints: ["把产品的决定与平台可移植规则分开。"],
      performanceRisks: ["把 will-change 通用化会给渲染资源带来压力。"],
      accessibilityRisks: ["动效规则需要相应的触屏、键盘和减弱动效验收。"],
    },
    applicability: {
      suitableScenarios: ["可以重复评估的交互与设计语言。"], unsuitableScenarios: ["团队尚未形成判断，且缺少真实任务反馈。"],
      prerequisites: ["说明项目目标、当前基线和评审人。"], componentTypes: [],
      projectConstraints: ["高频和低频、进入和离开、展示和操作分别取样。"],
    },
  },
  "recipe/toolbar-button": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "同级次要按钮连续切换时需要反馈，同时主要命令需要持续可识别。",
      designReasoning: "先建立视觉优先级，再只给语义相邻的次要操作编组。",
      expectedOutcome: "主要命令在静态状态清楚可见，次要组内反馈连续。",
    },
    tradeOffs: {
      advantages: ["统一组内反馈，提高主次辨识。"], disadvantages: ["跨组过渡会掩盖命令边界。"],
      implementationCost: "原生按钮变体加组内测量和中断式过渡。",
      structuralConstraints: ["同级操作的背景层和主要、危险操作隔离。"],
      performanceRisks: ["避免给每个按钮分别维护跟随层。"], accessibilityRisks: ["键盘焦点样式独立于悬停。"],
    },
    applicability: {
      suitableScenarios: ["有明确主命令且多个等价次操作的工具栏。"], unsuitableScenarios: ["大量离散命令或全部操作同等重要。"],
      prerequisites: ["有明确的操作排序和风险语义。"], componentTypes: ["button"],
      projectConstraints: ["触屏、减弱动效、焦点移动和禁用态都可直接使用。"],
    },
  },
  "recipe/compact-action-card": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "密集列表里的卡片既要容易区分，又不能因悬停使标题和图像晃动。",
      designReasoning: "用内容层级表达信息，用更弱的共享背景表达指针目标。组合跨文章，需在卡片的实际尺寸下试验。",
      expectedOutcome: "组内反馈可见，内容的阅读位置稳定。",
    },
    tradeOffs: {
      advantages: ["保持内容稳定并提供组关系。"], disadvantages: ["大间距、跨行或异高时过渡容易跳跃。"],
      implementationCost: "为卡片几何、换行和失焦建立回退。",
      structuralConstraints: ["只有同一用途和明确主入口的相邻卡片可共用背景。"],
      performanceRisks: ["图片加载后需要更新几何，避免反复在绘制间读取。"],
      accessibilityRisks: ["嵌套操作不能被整卡链接盖住；保留独立焦点。"],
    },
    applicability: {
      suitableScenarios: ["用途一致的紧凑列表卡片。"], unsuitableScenarios: ["独立内容卡、跨行密集网格、含复杂嵌套操作。"],
      prerequisites: ["静态层级可读，确认主入口和二级操作。"], componentTypes: ["card"],
      projectConstraints: ["大卡片从更接近原尺寸的背景比例试起；越组即回到静态。"],
    },
  },
  "recipe/filter-drawer": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "完成多步筛选时需要保留原列表和步骤关系，也要避免滚动误关。",
      designReasoning: "采用状态清晰的内页过渡。将 Vaul 的手势仲裁用于移动承载层，桌面悬浮是独立选择。",
      expectedOutcome: "切换筛选步骤时方向清楚，未提交内容在异常手势下仍受到保护。",
    },
    tradeOffs: {
      advantages: ["保留列表与表单的空间关系。"], disadvantages: ["键盘、滚动和惯性边界提高实现复杂度。"],
      implementationCost: "独立处理桌面尺寸、移动输入、滚动仲裁、关闭和状态保护。",
      structuralConstraints: ["页面、外层尺寸、内层步骤和滚动容器分层。"],
      performanceRisks: ["长列表拖动优先验证 transform 的帧时间。"], accessibilityRisks: ["手势与 Escape、按钮应走同一退出策略。"],
    },
    applicability: {
      suitableScenarios: ["有第二步筛选且要维持列表上下文。"], unsuitableScenarios: ["单步简单选项或需要独立路由的长流程。"],
      prerequisites: ["明确提交、返回、取消和未保存策略。"], componentTypes: ["drawer"],
      projectConstraints: ["用实际手机测试软键盘和惯性，测出项目自己的距离和速度阈值。"],
    },
  },
  "recipe/contextual-dialog": {
    evidenceLevel: derived,
    designRationale: {
      problemBeingSolved: "低频确认时用户应理解从哪个操作进入，又不能让重复操作变慢。",
      designReasoning: "为明确可见的触发点使用克制的变换原点，高频或减弱动效场景即时呈现。",
      expectedOutcome: "对话框语义和注意力移动明确，并保留安全的操作路径。",
    },
    tradeOffs: {
      advantages: ["保留触发来源的线索。"], disadvantages: ["反复播放或错位的原点会分散注意。"],
      implementationCost: "处理键盘激活、触发点移除与焦点回退。",
      structuralConstraints: ["语义层、焦点管理与外观层分开。"],
      performanceRisks: ["一次读取开始时的几何，避免逐帧读取。"], accessibilityRisks: ["依赖动画传递关键信息会遗漏减弱动效用户。"],
    },
    applicability: {
      suitableScenarios: ["可见触发控件发起的低频确认。"], unsuitableScenarios: ["快捷搜索、后台触发、无稳定触发点。"],
      prerequisites: ["标题、描述、关闭和焦点回归都能独立运行。"], componentTypes: ["dialog"],
      projectConstraints: ["0.8 是发芽案例参数，采用前需用实际尺寸与频率对照静态版本。"],
    },
  },
};
