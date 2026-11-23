export type PreviewQuality = {
  qualityLevel: 0 | 1 | 2 | 3;
  visualQuality: string;
  interactionQuality: string;
  motionQuality: string;
  accessibilityStatus: "pending" | "verified";
  responsiveStatus: "pending" | "verified";
  verifiedBehaviors: readonly string[];
  missingBehaviors: readonly string[];
  qualityEvidence: readonly string[];
  lastQualityAudit: string | null;
};

export function initialPreviewQuality(available: boolean): PreviewQuality {
  return {
    qualityLevel: available ? 1 : 0,
    visualQuality: available ? "基础场景" : "待接入",
    interactionQuality: "逐项验收待补充",
    motionQuality: "逐项验收待补充",
    accessibilityStatus: "pending",
    responsiveStatus: "pending",
    verifiedBehaviors: [],
    missingBehaviors: available ? ["专用场景的浏览器验收"] : ["可运行的站内实现"],
    qualityEvidence: [],
    lastQualityAudit: null,
  };
}

const controls: Record<string, readonly string[]> = {
  "base-ui/checkbox": ["键盘与点击切换", "禁用与状态提示"],
  "base-ui/checkbox-group": ["部分选中、全选、取消全选和计数", "禁用选项"],
  "base-ui/collapsible": ["内容随高度打开和关闭", "键盘与减少动态效果"],
  "base-ui/accordion": ["单开与多开", "键盘展开及内容分组"],
  "base-ui/popover": ["实际定位翻转", "点击外部、Escape 与归焦"],
  "base-ui/tooltip": ["悬停延迟、键盘聚焦与连续切换", "描述关联"],
  "base-ui/progress": ["进度分段、完成及再次上传"],
  "base-ui/slider": ["指针拖动、范围、方向键及禁用"],
  "base-ui/radio-group": ["键盘单选与状态反馈"],
  "base-ui/select": ["键盘展开与选择"],
  "radix-ui/alert-dialog": ["取消初始焦点与确认反馈"],
  "shadcn-ui/resizable": ["方向键及指针调整实际分栏"],
  "shadcn-ui/breadcrumb": ["披露、Escape、归焦及当前位置"],
  "shadcn-ui/checkbox": ["点击、Space、禁用和状态反馈"],
  "shadcn-ui/dialog": ["初始焦点、循环、编辑与焦点归还"],
  "shadcn-ui/sheet": ["触摸触发、键盘关闭、归焦及静态过渡"],
};

const motion: Record<string, readonly string[]> = {
  "magic-ui/animated-gradient-text": ["默认播放与字形内颜色变化", "减少动态效果"],
  "magic-ui/animated-shiny-text": ["轨迹位移与窄高光", "减少动态效果"],
  "magic-ui/aurora-text": ["多色渐变持续变化", "减少动态效果"],
  "magic-ui/border-beam": ["连续边框轨迹、悬停与离屏暂停", "截图变化及减少动态效果"],
  "magic-ui/marquee": ["实际平移、反向、悬停暂停和无横向溢出", "减少动态效果"],
  "magic-ui/number-ticker": ["从初值到终值、手动重播", "减少动态效果"],
  "motion-primitives/animated-group": ["错峰入场、终态保留及重播", "减少动态效果"],
  "motion-primitives/text-effect": ["逐字模糊揭示、终态保留及阅读顺序", "减少动态效果"],
};

export function previewQuality(componentId: string, available: boolean): PreviewQuality {
  if (!available) return initialPreviewQuality(false);
  const interactions = controls[componentId];
  const movements = motion[componentId];
  const evidence = interactions ?? movements;
  if (!evidence) return {
    ...initialPreviewQuality(true),
    responsiveStatus: "verified",
    verifiedBehaviors: ["可见内容与 375 px 横向边界"],
    qualityEvidence: ["tests/e2e/preview-quality.spec.ts · 全量 Chromium 检查"],
    lastQualityAudit: "2026-11-23",
  };
  return {
    qualityLevel: movements ? 3 : 2,
    visualQuality: movements ? "专用动效场景" : "专用交互场景",
    interactionQuality: evidence.join("；"),
    motionQuality: movements ? movements.join("；") : "按组件语义验证",
    accessibilityStatus: "verified",
    responsiveStatus: "verified",
    verifiedBehaviors: evidence,
    missingBehaviors: ["真机与其他浏览器"],
    qualityEvidence: ["tests/e2e/preview-quality.spec.ts", "docs/PREVIEW_QUALITY_AUDIT.md"],
    lastQualityAudit: "2026-11-23",
  };
}
