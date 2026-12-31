import fs from "node:fs";
import path from "node:path";
import { transformWithEsbuild } from "vite";
import { identify } from "./classify.mjs";
const home = process.argv[2];
const read = (file) => fs.readFileSync(file, "utf8");
const root = path.join(home, "sources/mui-base");
const spec = {
  ...JSON.parse(read(path.join(root, "ref.json"))),
  license: "MIT",
  notes:
    "来自 Base UI 文档的 CSS Modules 版本，保留组件组合、交互事件和样式。只移除 TypeScript 类型，外部导航在预览中停用。",
};
const prefix = "docs/src/app/(docs)/react/components/";
const src = path.join(root, "src", prefix);
const accepted = [],
  failed = [];
const sources = fs
  .readdirSync(src, { recursive: true })
  .filter((name) => /^[^/]+\/demos\/[^/]+\/css-modules\/index\.tsx$/.test(name))
  .sort();
const singleNames = {
  "alert-dialog": ["dialog", "确认对话框"],
  autocomplete: ["select", "自动补全"],
  "checkbox-group": ["toggle", "复选组"],
  collapsible: ["data-list", "折叠面板"],
  "context-menu": ["popover-menu", "上下文菜单"],
  field: ["input", "关联字段"],
  fieldset: ["input", "字段分组"],
  form: ["input", "表单"],
  listbox: ["select", "选项列表"],
  menu: ["popover-menu", "下拉菜单"],
  menubar: ["toolbar", "菜单栏"],
  "navigation-menu": ["navigation", "导航菜单"],
  "number-field": ["input", "数值输入"],
  "otp-field": ["input", "分格验证码"],
  "password-field": ["input", "密码输入"],
  "preview-card": ["tooltip", "预览浮层"],
  "radio-group": ["toggle", "单选组"],
  "scroll-area": ["data-list", "可滚动区域"],
  "toggle-group": ["toggle", "组合按钮"],
  toast: ["toast", "消息通知"],
};
const variants = {
  hero: "基本交互",
  "hidden-until-found": "页内查找可展开",
  multiple: "多项并存",
  "detached-triggers-controlled": "外部触发与受控状态",
  "detached-triggers-simple": "分离式触发器",
  "detached-triggers-full": "共享多个触发器",
  "open-from-menu": "从菜单打开",
  "auto-highlight": "自动高亮匹配项",
  "fuzzy-matching": "模糊匹配",
  grouped: "分组显示",
  inline: "内联建议",
  limit: "限制结果数量",
  virtualized: "虚拟滚动",
  nested: "多级嵌套",
  parent: "父级联选",
  "create-items": "创建新选项",
  submenu: "子菜单",
  "focus-management": "焦点管理",
  "inside-scroll": "内容区滚动",
  "outside-scroll": "外层滚动",
  uncontained: "独立内容层",
  "indent-provider": "背景视图退让",
  "non-modal": "保留背景操作",
  position: "方位切换",
  "snap-points": "分段吸附",
  "swipe-area": "边缘滑动唤起",
  "virtual-keyboard-aware": "适配虚拟键盘",
  zod: "本地规则校验",
  "multi-selection": "多项选择",
  "opt-in-selection": "主动选择",
  arrow: "指向触发项的箭头",
  "checkbox-items": "多选菜单项",
  filter: "筛选选项",
  "group-labels": "分组说明",
  "open-on-hover": "悬停打开",
  "radio-items": "互斥菜单项",
  "nested-inline": "内联子级导航",
  alphanumeric: "字母数字混输",
  "custom-sanitize": "输入清洗",
  password: "隐藏输入",
  "animate-between-icons": "显隐切换图标",
  "animate-icon-path": "显隐路径过渡",
  both: "双向滚动",
  "scroll-fade": "边缘滚动提示",
  "object-values": "对象选项",
  "edge-alignment": "滑块端点对齐",
  marks: "刻度提示",
  "range-slider": "双端范围",
  steps: "按步长调节",
  vertical: "垂直调节",
  "animated-panels": "面板切换动效",
  anchored: "锚点提示",
  custom: "自定义内容",
  deduplicate: "合并重复通知",
  undo: "可撤销操作",
  "varying-heights": "不同高度的通知堆叠",
};
const title = (slug) =>
  slug
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
const images = {
  "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80": "portrait.jpg",
  "https://images.unsplash.com/photo-1619615391095-dfa29e1672ef?q=80&w=448&h=300": "typography.jpg",
};
for (const relative of sources) {
  const [topic, , slug] = relative.split("/");
  const file = prefix + relative;
  try {
    if (
      /^(progress|separator|meter)$/.test(topic) ||
      /^(?:detached-triggers-simple|detached-triggers-controlled|animate-between-icons|arrow|edge-alignment)$/.test(
        slug,
      )
    )
      throw Error("Variant only");
    const family = title(topic).replaceAll(" ", "");
    const detail = title(slug).replaceAll(" ", "");
    const item = identify(family, detail);
    const [category, zh] = singleNames[topic] || [item.category, item.zh];
    const raw = read(path.join(src, relative));
    const assets = {},
      links = [];
    let { code } = await transformWithEsbuild(raw, relative, {
      jsx: "preserve",
      target: "es2022",
      legalComments: "none",
    });
    if (
      !code.includes("export default") ||
      /\b(?:setTimeout|setInterval|fetch|alert|confirm|prompt|eval|require)\s*\(|\b(?:mock|fake|fixture|stub)\w*\b|Math\.random|navigator\.|window\.open|document\.write|localStorage|<iframe\b|\.innerHTML\b/.test(
        code,
      )
    )
      throw Error("Host or simulated flow");
    for (const [, name] of code.matchAll(/(?:from\s+|import\s+)["']([^"']+)["']/g)) {
      if (
        ["react", "react-dom", "@tanstack/react-virtual", "match-sorter", "zod"].includes(name) ||
        name.startsWith("@base-ui/react/")
      )
        continue;
      if (!/^\.\.?\//.test(name) || !name.endsWith(".module.css"))
        throw Error("Unsupported dependency " + name);
      const style = path.resolve(path.dirname(path.join(src, relative)), name);
      if (!style.startsWith(src) || !fs.existsSync(style)) throw Error("CSS module missing");
      const asset = "assets/" + (name.startsWith("../") ? "shared" : "index") + ".module.css";
      assets[asset] = style;
      code = code.replaceAll('"' + name + '"', '"./' + asset + '"');
    }
    for (const [url, name] of Object.entries(images)) {
      if (!code.includes(url)) continue;
      const asset = "assets/" + name;
      assets[asset] = path.join(home, "base-assets", name);
      code = code.replaceAll(
        'src="' + url + '"',
        'src={new URL("./' + asset + '", import.meta.url).href}',
      );
      links.push(url);
    }
    if (/src\s*=\s*["'{]*https?:|<video|<audio/.test(code)) throw Error("Remote image");
    if (!/import (?:\* as )?React[ ,]/.test(code)) code = 'import React from "react";\n' + code;
    const format =
      /^(autocomplete|combobox|input|number-field|password-field|otp-field|select|slider|field)$/.test(
        topic,
      )
        ? "control"
        : /^(checkbox|switch|alert-dialog|dialog|context-menu|drawer|menu|popover|preview-card|toast|toggle|toggle-group|tooltip|avatar|radio-group|checkbox-group|button)$/.test(
              topic,
            )
          ? "fit"
          : "panel";
    const css =
      "*,*::before,*::after { box-sizing:border-box; }\nhtml { font-family: system-ui, sans-serif; line-height:1.5; color-scheme: light; }\nbutton,input,select,textarea { font:inherit; }\n#specimen { display:grid; justify-items:center; align-items:center; gap:12px; }\n#specimen > * { max-width:100%; min-width:0; }\n";
    const variant = variants[slug] || title(slug);
    const notes =
      spec.notes +
      (links.length ? " 本地图片沿用原文档的 Unsplash 摄影素材，地址见 image-sources.json。" : "");
    accepted.push({
      key: "baseui",
      family,
      detail,
      file,
      id: topic + "-" + slug,
      category,
      format,
      name: title(topic) + " · " + title(slug),
      zhName: zh + " · " + variant,
      summary: "在 " + zh + "中体验" + variant + "，对照 Base UI 的焦点、布局和交互反馈。",
      notes,
      css,
      code,
      assets,
      extra: links.length ? { "image-sources.json": JSON.stringify(links, null, 2) + "\n" } : {},
    });
  } catch (error) {
    failed.push([file, error.message.split("\n")[0]]);
  }
}
fs.writeFileSync(path.join(home, "pools/baseui.json"), JSON.stringify({ spec, accepted, failed }));
const breakdown = {};
for (const [, reason] of failed) breakdown[reason] = (breakdown[reason] || 0) + 1;
console.log("Base UI", sources.length, "examples", accepted.length, "eligible", breakdown);
