import type { Entry } from "./spec.ts";

type Row = readonly [slug: string, category: string, description: string, tags?: string];

function entries(rows: readonly Row[], locate: (slug: string) => Pick<Entry, "paths" | "documentationUrl" | "demoUrl" | "packageManifest">): Entry[] {
  return rows.map(([slug, category, description, tags]) => ({
    slug, category, description, name: slug.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(" "),
    ...(tags ? { interactionTags: tags.split(" ") } : {}),
    ...locate(slug),
  }));
}

export const shadcnExpansion = entries([
  ["accordion","disclosure","展开分组内容，适合常见问题和分层设置。","expand-collapse keyboard-navigation"],
  ["alert","feedback","就地展示需要注意的信息。"], ["alert-dialog","dialog","通过模态确认需要明确承诺的操作。","focus-trap escape-dismiss"],
  ["avatar","identity","用头像图像及回退内容标识用户。"], ["badge","status","用短标签标识状态或类别。"],
  ["breadcrumb","navigation","用路径层级显示当前页面位置。"], ["calendar","date","通过日历网格浏览和选择日期。","date-selection keyboard-navigation"],
  ["carousel","scroll","分页浏览横向幻灯片。","slide keyboard-navigation"], ["checkbox","selection","切换布尔选项。","toggle keyboard-navigation"],
  ["collapsible","disclosure","在单个触发器下展开辅助内容。","expand-collapse"], ["command","search","搜索并通过键盘执行命令。","keyboard-navigation"],
  ["context-menu","menu","在指针位置打开上下文操作。","keyboard-navigation"], ["dropdown-menu","menu","从触发器打开分组操作菜单。","keyboard-navigation"],
  ["hover-card","popover","悬停后展示链接相关的补充信息。","hover"], ["menubar","menu","以横向菜单条组织多个命令组。","keyboard-navigation"],
  ["navigation-menu","navigation","把导航链接与可展开内容组织在导航条中。","keyboard-navigation"], ["pagination","navigation","跳转到数据列表的上一页、下一页或指定页。"],
  ["progress","feedback","呈现任务的当前完成比例。"], ["radio-group","selection","在关联选项中选择一个。","keyboard-navigation"],
  ["resizable","layout","通过分隔把手调整相邻面板尺寸。","drag"], ["scroll-area","scroll","为溢出内容提供可滚动区域及滚动条。","scroll"],
  ["select","selection","打开候选项并选择单值。","keyboard-navigation"], ["separator","layout","分隔相邻的内容组。"],
  ["sheet","drawer","从屏幕边缘打开独立的内容面板。","slide focus-trap"], ["skeleton","feedback","保留加载中内容的预期轮廓。"],
  ["slider","range","沿轨道拖动数值范围。","drag keyboard-navigation"], ["switch","selection","在开启和关闭状态间切换。","toggle"],
  ["table","data-display","以行列标题和单元格呈现表格数据。"], ["textarea","input","录入、编辑多行文本。"],
  ["sonner","toast","在页面边缘显示短时通知。"], ["toggle","button","带按下状态的开关按钮。","toggle"],
  ["toggle-group","selection","把一组可切换按钮组织成关联选项。","toggle keyboard-navigation"],
  ["aspect-ratio","layout","使用固定比例承载图像或视图。"], ["empty","feedback","说明内容缺失，并为下一步操作留出位置。"],
  ["input-otp","input","把一次性验证码输入分为可导航的插槽。","keyboard-navigation"], ["popover","popover","在锚点附近打开非模态浮层。","escape-dismiss"],
], (slug) => ({
  paths: [`apps/v4/registry/bases/radix/ui/${slug}.tsx`],
  documentationUrl: `https://ui.shadcn.com/docs/components/radix/${slug === "sonner" ? "toast" : slug}`,
}));

export const radixExpansion = entries([
  ["accordion","disclosure","按独立面板展开折叠内容。","expand-collapse keyboard-navigation"],
  ["alert-dialog","dialog","需要明确决策的无样式模态原语。","focus-trap escape-dismiss"], ["avatar","identity","提供头像图像及延时回退。"],
  ["checkbox","selection","提供选中、未选中与不确定态。","toggle"], ["collapsible","disclosure","控制单个内容区域的显隐。","expand-collapse"],
  ["context-menu","menu","用右键或长按打开上下文命令。","keyboard-navigation"], ["dropdown-menu","menu","锚定于按钮的菜单及子菜单。","keyboard-navigation"],
  ["hover-card","popover","悬停显示补充信息。","hover"], ["label","input","关联字段并转移点击焦点。","focus"],
  ["menubar","menu","用方向键导航横向菜单。","keyboard-navigation"], ["navigation-menu","navigation","组织站点导航与展开面板。","keyboard-navigation"],
  ["popover","popover","定位和管理锚点附近的交互浮层。","escape-dismiss"], ["progress","feedback","语义化地报告完成进度。"],
  ["radio-group","selection","支持方向键的单值选择组。","keyboard-navigation"], ["scroll-area","scroll","使用原生滚动与可样式化滚动条。","scroll"],
  ["select","selection","可用键盘选择并定位当前项的下拉原语。","keyboard-navigation"], ["slider","range","通过滑块调节单个或多个值。","drag keyboard-navigation"],
  ["switch","selection","二元状态切换原语。","toggle"], ["toggle","button","提供双态按钮语义。","toggle"],
  ["toolbar","navigation","用方向键在相关操作间移动焦点。","keyboard-navigation"],
  ["toast","toast","临时通知及其关闭和停留行为。","swipe"], ["separator","layout","提供语义化的区域分隔。"],
], (slug) => ({
  paths: [`packages/react/${slug}/src/${slug}.tsx`], packageManifest: `packages/react/${slug}/package.json`,
  documentationUrl: `https://www.radix-ui.com/primitives/docs/components/${slug}`,
}));

const baseRows: readonly Row[] = [
  ["accordion","disclosure","由独立标题触发的折叠组。","expand-collapse keyboard-navigation"],
  ["autocomplete","search","输入时根据已有选项提供文本补全。","keyboard-navigation"],
  ["avatar","identity","渲染用户图像与回退内容。"],
  ["checkbox","selection","通过复选框更改布尔值。","toggle"], ["checkbox-group","selection","组织关联复选项与共享选择值。","toggle"],
  ["collapsible","disclosure","提供可控制的单组收展状态。","expand-collapse"], ["combobox","selection","结合输入过滤和选项提交。","keyboard-navigation"],
  ["context-menu","menu","围绕当前操作位置展示菜单。","keyboard-navigation"],
  ["menu","menu","组合菜单、触发器和键盘导航。","keyboard-navigation"], ["menubar","menu","组织一组持久的菜单入口。","keyboard-navigation"],
  ["navigation-menu","navigation","为多个导航入口提供可展开内容。","keyboard-navigation"],
  ["number-field","input","使用输入、加减按钮或键盘调整数值。","keyboard-navigation"], ["popover","popover","以触发元素作为锚点定位浮层。","escape-dismiss"],
  ["preview-card","popover","在链接附近展示预览内容。","hover focus"],
  ["progress","feedback","给出有界任务的进度。"],
  ["radio-group","selection","用键盘或指针提交唯一选项。","keyboard-navigation"],
  ["scroll-area","scroll","处理滚动视口和滚动条。","scroll"], ["select","selection","从浮层候选项中选择值。","keyboard-navigation"],
  ["slider","range","支持拖动和方向键的数值调节。","drag keyboard-navigation"], ["switch","selection","切换具有明确开关语义的值。","toggle"],
  ["tabs","tabs","切换一组由标签关联的内容面板。","keyboard-navigation"], ["toggle","button","用按钮切换选中态。","toggle"],
  ["toolbar","navigation","在成组操作之间进行键盘导航。","keyboard-navigation"],
];
const baseRoots: Record<string, string> = {
  "accordion": "root/AccordionRoot.tsx",
  "autocomplete": "root/AutocompleteRoot.tsx",
  "avatar": "root/AvatarRoot.tsx",
  "checkbox": "root/CheckboxRoot.tsx",
  "checkbox-group": "CheckboxGroup.tsx",
  "collapsible": "root/CollapsibleRoot.tsx",
  "combobox": "root/ComboboxRoot.tsx",
  "context-menu": "root/ContextMenuRoot.tsx",
  "menu": "root/MenuRoot.tsx",
  "menubar": "Menubar.tsx",
  "navigation-menu": "root/NavigationMenuRoot.tsx",
  "number-field": "root/NumberFieldRoot.tsx",
  "popover": "root/PopoverRoot.tsx",
  "preview-card": "root/PreviewCardRoot.tsx",
  "progress": "root/ProgressRoot.tsx",
  "radio-group": "RadioGroup.tsx",
  "scroll-area": "root/ScrollAreaRoot.tsx",
  "select": "root/SelectRoot.tsx",
  "slider": "root/SliderRoot.tsx",
  "switch": "root/SwitchRoot.tsx",
  "tabs": "root/TabsRoot.tsx",
  "toggle": "Toggle.tsx",
  "toolbar": "root/ToolbarRoot.tsx"
};

export const baseExpansion = entries(baseRows, (slug) => ({
  paths: [`packages/react/src/${slug}/index.ts`, `packages/react/src/${slug}/${baseRoots[slug]}`],
  documentationUrl: `https://base-ui.com/react/components/${slug}`,
}));

export const magicExpansion = entries([
  ["animated-beam","decoration","以动画光束连接元素节点。","svg-animation"],
  ["animated-list","animation","逐项引入列表内容。","stagger"], ["animated-shiny-text","text","在文字上移动窄高光。","gradient-animation"],
  ["aurora-text","text","让多色光带流经字形。","gradient-animation"], ["blur-fade","animation","使用模糊与透明度组合入场。","blur fade"],
  ["dock","navigation","指针靠近时放大操作图标。","hover magnetic"], ["hyper-text","text","使用字符替换序列揭示文字。","text-scramble"],
  ["interactive-grid-pattern","decoration","鼠标经过时改变网格单元显示。","hover"],
  ["marquee","layout","连续滚动一组可重复的内容。","continuous-scroll"], ["meteors","decoration","以不同延迟表现流星掠过。","stagger"],
  ["number-ticker","text","对目标数值做平滑计数。","spring"],
  ["ripple","decoration","用多层同心圆展示扩散波纹。","scale"],
  ["shimmer-button","button","沿按钮表面移动光泽。","gradient-animation"],
  ["sparkles-text","text","在文字四周添加闪烁粒子。","stagger"], ["text-reveal","text","随滚动逐步显露文字。","scroll"],
  ["word-rotate","text","在一组词之间切换显示。","slide"], ["shine-border","decoration","沿面板边界展示颜色流动。","border-animation"],
], (slug) => ({
  paths: [`apps/www/registry/magicui/${slug}.tsx`], documentationUrl: `https://magicui.design/docs/components/${slug}`,
}));

export const motionExpansion = entries([
  ["animated-background","decoration","在关联元素之间移动共享背景。","shared-element"],
  ["animated-number","text","通过过渡更新数字显示。","spring"], ["border-trail","decoration","沿容器边缘移动高光。","border-animation"],
  ["infinite-slider","scroll","持续滚动一组内容。","continuous-scroll"],
  ["magnetic","animation","使元素受指针位置影响而偏移。","cursor-follow magnetic"], ["morphing-dialog","dialog","以共享几何连接入口与模态内容。","morph shared-element"],
  ["sliding-number","text","用位数滚动表达数值变化。","slide"], ["text-scramble","text","通过多次字符替换显示目标文本。","text-scramble"],
  ["text-shimmer","text","让高光穿过文字。","gradient-animation"], ["text-loop","text","循环切换文字内容。","slide"],
], (slug) => ({
  paths: [`components/core/${slug}.tsx`],
  documentationUrl: `https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/${slug}/page.mdx`,
}));
