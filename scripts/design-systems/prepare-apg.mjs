import fs from "node:fs";
import path from "node:path";
import { parseFragment } from "parse5";
import { parse } from "@babel/parser";
const home = process.argv[2];
const source = path.join(home, "sources/ariaapg");
const read = (file) => fs.readFileSync(file, "utf8");
const prefix = "content/patterns/";
const src = path.join(source, "src", prefix);
const spec = {
  ...JSON.parse(read(path.join(source, "ref.json"))),
  license: "W3C Software and Document License",
  licenseFile: "LICENSE.md",
  notes:
    "摘自 W3C WAI-ARIA Authoring Practices Guide。移除说明站点的导航、源码高亮与外部跳转，保留示例结构、键盘行为和本地样式。示例供对照学习，使用前请结合实际辅助技术复核。",
};
const categories = {
  accordion: "data-list",
  alert: "toast",
  breadcrumb: "navigation",
  carousel: "gallery",
  checkbox: "toggle",
  combobox: "select",
  "dialog-modal": "dialog",
  disclosure: "data-list",
  grid: "data-list",
  listbox: "select",
  "menu-button": "popover-menu",
  menubar: "toolbar",
  meter: "empty-loading",
  radio: "toggle",
  slider: "slider",
  "slider-multithumb": "slider",
  spinbutton: "input",
  switch: "toggle",
  table: "data-list",
  tabs: "tabs",
  treeview: "data-list",
};
const captions = {
  accordion: "多段问答折叠栏",
  alert: "由按钮触发的即时播报",
  breadcrumb: "标明当前页的面包屑",
  "carousel-1-prev-next": "可暂停的前后翻页轮播",
  "carousel-2-tablist": "由页签控制的轮播",
  "checkbox-mixed": "部分选中的父级复选框",
  checkbox: "空格切换的复选组",
  "combobox-autocomplete-both": "输入行内补全并展开选项",
  "combobox-autocomplete-list": "列出匹配的候选项",
  "combobox-autocomplete-none": "编辑输入与固定选项",
  "combobox-select-only": "只可选择的组合框",
  "grid-combo": "多列建议组合框",
  dialog: "多级模态框与焦点返回",
  "disclosure-card": "可展开内容卡片",
  "disclosure-faq": "逐项展开常见问题",
  "disclosure-image-description": "附带长描述的图像",
  "disclosure-navigation-hybrid": "链接与展开按钮共存的菜单",
  "disclosure-navigation": "展开式站点导航",
  "data-grids-1": "可逐格移动焦点的数据表",
  "data-grids-2": "可排序的可编辑数据网格",
  "data-grids-3": "可隐藏列的滚动数据表",
  "layout-grids-1": "方向键浏览的链接组",
  "layout-grids-2": "可编辑的联系人列表",
  "layout-grids-3": "可滚动的搜索结果网格",
  "listbox-actions": "列表与操作菜单",
  "listbox-collapsible": "可收起的选项列表",
  "listbox-grouped": "带分组说明的列表",
  "listbox-rearrangeable-1": "单选列表间移动与排序",
  "listbox-rearrangeable-2": "多选列表间批量移动",
  "listbox-scrollable": "跟随焦点滚动的列表",
  "menu-button-actions-active-descendant": "由活动后代管理焦点的操作菜单",
  "menu-button-actions": "转移实际焦点的操作菜单",
  "menubar-editor": "编辑器的多级菜单栏",
  "menubar-navigation": "层级导航菜单栏",
  meter: "具有数值说明的计量表",
  "radio-activedescendant": "使用活动后代的单选组",
  "radio-rating": "可键盘操作的星级评分",
  radio: "移动焦点的单选组",
  "slider-color-viewer": "多通道颜色滑杆",
  "slider-multithumb": "价格范围双滑杆",
  "slider-rating": "分值滑杆与文字说明",
  "slider-seek": "以时间播报的进度滑杆",
  "slider-temperature": "纵向温度调节滑杆",
  "datepicker-spinbuttons": "日期分段增减输入",
  "quantity-spinbutton": "数值增减输入",
  "switch-button": "按钮语义的开关",
  "switch-checkbox": "原生复选框驱动的开关",
  switch: "自定义开关与焦点反馈",
  "sortable-table": "点击表头切换排序",
  table: "由 ARIA 角色构成的数据表",
  "tabs-actions": "带弹出菜单的页签",
  "tabs-automatic": "焦点移入即切换的页签",
  "tabs-manual": "确认后切换的页签",
  "treeview-1a": "由浏览器计算层级的文件树",
  "treeview-1b": "显式声明层级的文件树",
  "treeview-navigation": "与内容区域联动的目录树",
};
function text(node) {
  if (!node) return "";
  if (node.nodeName === "#text") return node.value;
  return (
    (node.childNodes || []).map(text).join("") + (/^(?:p|li|h2|br)$/.test(node.tagName) ? "\n\n" : "")
  );
}
const licenses = ["", "-2015"]
  .map((suffix) => {
    const doc = read(path.join(home, "w3c-license" + suffix + ".html"));
    const block = doc.slice(doc.indexOf('<h2 id="license">'), doc.indexOf('<h2 id="versions">'));
    const body = text(parseFragment(block)).trim();
    if (!body.includes("Permission to copy") || !body.includes("COPYRIGHT HOLDERS WILL NOT BE LIABLE"))
      throw Error("Incomplete W3C license");
    return (
      "W3C Software and Document License " +
      (suffix ? "2015" : "2023") +
      "\nhttps://www.w3.org/copyright/software-license-" +
      (suffix ? "2015" : "2023") +
      "/\n\n" +
      body
    );
  })
  .join("\n\n");
const accepted = [],
  failed = [];
for (const file of fs
  .readdirSync(src, { recursive: true })
  .filter((file) => /^[^/]+\/examples\/[^/]+\.html$/.test(file))
  .sort()) {
  const family = file.split("/")[0];
  const page = path.join(src, file);
  const folder = path.dirname(page);
  const original = read(page);
  const title = original.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim();
  const head = original.split("</head>")[0];
  const styles = Array.from(head.matchAll(/<link[^>]+href="(css\/[^"]+\.css)"/g), (row) => row[1]);
  const scripts = Array.from(
    original.matchAll(/<script[^>]*src="([^"]+\.js)"/g),
    (row) => row[1],
  ).filter((name) => !name.includes("shared/") || name.endsWith("/utils.js"));
  const pattern =
    /id="ex(\d*)_start_sep"[^>]*><\/div>([\s\S]*?)<div role="separator" id="ex\1_end_sep"/g;
  for (const sample of original.matchAll(pattern)) {
    const id = path.basename(file, ".html") + (sample[1] ? "-" + sample[1] : "");
    try {
      if (
        /Deprecated|Experimental/.test(title) ||
        !captions[id] ||
        !categories[family] ||
        ["treeview-1b", "switch-button", "carousel-1-prev-next", "carousel-2-tablist"].includes(id)
      )
        throw Error("Excluded example type or near-duplicate");
      const assets = {};
      function local(base, ref) {
        const result = path.resolve(base, ref);
        if (!result.startsWith(path.join(source, "src/content") + path.sep) || !fs.existsSync(result))
          throw Error("Missing local resource " + ref);
        return result;
      }
      const attach = (base, ref) => {
        const disk = local(base, ref);
        if (!/\.(?:png|jpg|svg)$/i.test(disk)) throw Error("Unexpected media");
        const target = "assets/" + path.basename(ref);
        if (assets[target] && assets[target] !== disk) throw Error("Conflicting filename");
        assets[target] = disk;
        return target;
      };
      const line = original.slice(0, sample.index).split("\n").length;
      const fileName = prefix + file + "#L" + line;
      const url = "https://github.com/" + spec.repo + "/blob/" + spec.sha + "/" + fileName;
      const heading = original.match(new RegExp('<h[23] id="ex' + sample[1] + '_label">([^<]*)'))?.[1];
      const name =
        sample[1] && heading
          ? heading.replace(/^Example \d+:\s*/, "")
          : title.replace(/\s+Example$/i, "");
      let markup = sample[2].trim().replace(/\bhref="(?!#)[^"]*"/g, 'href="#"');
      if (
        /<iframe|<script(?! type="text\/template")|\bfa[sr]?\b(?= fa-)|data-src|<video|<audio|onclick="alert|<form\b[^>]*action="/i.test(
          markup,
        )
      )
        throw Error("Extra page dependencies");
      markup = markup.replace(/\bsrc="([^"]+)"/g, (_, ref) => 'src="' + attach(folder, ref) + '"');
      let css = styles
        .map((ref) => {
          const file = local(folder, ref);
          const original = read(file);
          const applicable = markup.includes('role="separator"')
            ? original
            : original.replace(/\.menu-button-actions \[role="separator"\] \{[^}]*\}/g, "");
          return applicable.replace(
            /url\(["']?(\.\.\/[^)'"]+)["']?\)/g,
            (_, ref) => 'url("./' + attach(path.dirname(file), ref) + '")',
          );
        })
        .join("\n");
      css =
        "#specimen { font: 1rem/1.5 Arial, sans-serif; color:#222; }\n#specimen button, #specimen input, #specimen select, #specimen textarea { font-family:inherit; }\n" +
        css +
        "\n";
      let code = scripts.map((name) => read(local(folder, name))).join("\n\n");
      if (
        /(?:\b(?:mock|stub|fixture|fake)\w*\b|\b(?:fetch|prompt|alert|confirm)\s*\(|(?:window|document)\.(?:open|print|write|location\.href\s*=)|\b(?:localStorage|sessionStorage|navigator\.clipboard)|innerHTML\s*=\s*["'\x60]<iframe)/.test(
          code,
        )
      )
        throw Error("External action or persistent side effect");
      code +=
        '\n\ndocument.getElementById("specimen").addEventListener("submit", event => event.preventDefault());\n';
      parse(code, { sourceType: "module" });
      const extra = {
        "notice.txt":
          "This example includes material derived from " +
          name +
          " in the W3C WAI-ARIA Authoring Practices Guide.\n" +
          url +
          "\nCopyright © World Wide Web Consortium. https://www.w3.org/copyright/software-license-2023/\n\nUI Lab extracts the example from its documentation page, combines the original scripts for module loading, localizes asset links, disables form submission and external navigation, and supplies a preview container.\n\n" +
          licenses +
          "\n",
      };
      const category = categories[family];
      const format =
        {
          slider: "control",
          toggle: "panel",
          input: "panel",
          select: "panel",
          "popover-menu": "fit",
          dialog: "fit",
          toast: "panel",
        }[category] || "canvas";
      const summary = /grid|listbox|tabs|tree|combo|radio|slider|menubar/.test(id)
        ? "用 Tab 进入" + captions[id] + "，尝试方向键，比较当前焦点、选中状态和内容区域之间的对应关系。"
        : "在" + captions[id] + "中对照控件名称与状态，查看 W3C 为该模式提供的结构和可访问性语义。";
      accepted.push({
        key: "ariaapg",
        category,
        format,
        family,
        detail: id,
        id,
        name,
        zhName: captions[id],
        summary,
        vanilla: true,
        code,
        markup,
        css,
        assets,
        extra,
        url,
        file: fileName,
      });
    } catch (error) {
      failed.push([id, error.message.slice(0, 85)]);
    }
  }
}
fs.writeFileSync(path.join(home, "pools/ariaapg.json"), JSON.stringify({ spec, accepted, failed }));
console.log(
  "W3C APG",
  accepted.length,
  "eligible",
  failed.filter((row) => !row[1].startsWith("Excluded")),
);
