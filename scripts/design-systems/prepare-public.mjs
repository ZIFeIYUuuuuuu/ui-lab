import fs from "node:fs";
import path from "node:path";
import nunjucks from "nunjucks";
import * as sass from "sass";
import { parseFragment, serialize } from "parse5";
const [home, requested] = process.argv.slice(2);
const read = (filename) => fs.readFileSync(filename, "utf8");
const names = {
  accordion: "手风琴",
  "action-link": "下一步操作",
  "back-link": "返回链接",
  breadcrumbs: "面包屑",
  button: "按钮",
  buttons: "按钮",
  card: "内容卡片",
  "character-count": "输入计数",
  checkboxes: "复选框",
  "contents-list": "页内目录",
  "cookie-banner": "隐私选项",
  "date-input": "日期分栏输入",
  details: "详情披露",
  "do-and-dont-lists": "正反示例清单",
  "error-message": "字段纠错",
  "error-summary": "错误汇总",
  expander: "内容展开",
  feedback: "反馈选项",
  fieldset: "字段分组",
  "file-upload": "选择文件",
  "hint-text": "输入提示",
  "inset-text": "补充说明",
  "language-navigation": "切换语言",
  "notification-banner": "页内通知",
  "notification-banners": "页内通知",
  pagination: "分页导航",
  panel: "结果面板",
  "password-input": "密码输入",
  "phase-banner": "服务阶段提示",
  radios: "单项选择",
  "search-input": "站内检索",
  select: "下拉选择",
  "service-navigation": "服务导航",
  "summary-list": "信息核对清单",
  table: "数据表",
  tabs: "选项卡",
  tag: "进度标签",
  "task-list": "办理任务清单",
  "text-input": "文本输入",
  textarea: "长文本输入",
  "warning-callout": "重点提醒",
  "warning-text": "警示说明",
  addresses: "通信地址",
  "bank-details": "银行信息",
  "check-answers": "提交前核对",
  "check-a-service-is-suitable": "办理条件检查",
  "complete-multiple-tasks": "多项任务进度",
  "confirm-a-phone-number": "确认电话号码",
  "confirmation-pages": "确认页",
  "confirmation-page": "确认页",
  "contact-a-department-or-service-team": "联系服务部门",
  "cookies-page": "隐私偏好",
  dates: "填写日期",
  "email-addresses": "电子邮箱",
  "interruption-pages": "流程中断提示",
  "interruption-page": "流程中断提示",
  names: "姓名填写",
  "national-insurance-numbers": "社保编号",
  "page-not-found-pages": "页面未找到",
  "phone-numbers": "联系电话",
  "problem-with-the-service-pages": "服务异常提示",
  "question-pages": "逐步问答",
  "service-unavailable-pages": "暂停服务说明",
  "a-to-z-page": "字母索引",
  "ask-for-nhs-numbers": "服务编号输入",
  "hub-page": "服务导航中心",
  "mini-hub": "主题导航",
  "know-that-a-page-is-up-to-date": "内容更新状态",
  "start-page": "办理入口",
};
const variants = {
  default: "标准布局",
  inset: "内嵌",
  enhanced: "增强操作",
  input: "输入控件",
  linking: "链接定位",
  "linking-checkboxes-radios": "选择题定位",
  "linking-multiple-fields": "关联多个字段",
  "with-hint": "附加提示",
  "with-hint-text": "附加提示",
  "with-hints": "多项提示",
  "word-count": "按词数统计",
  threshold: "达到阈值时提示",
  "conditional-reveal": "选择后展开追问",
  "conditional-reveal-error": "追问内容的错误反馈",
  "items-with-hints": "选项附带提示",
  "items-with-a-text-divider": "选项之间的分隔说明",
  "none-option": "以上均不符合",
  inline: "同排选择",
  divider: "分组分隔",
  hint: "填写说明",
  "date-of-birth": "出生日期",
  "your-date-of-birth": "出生日期",
  "memorable-date": "具名日期",
  "error-date-of-birth": "分栏纠错",
  error: "错误反馈",
  "error-empty-field": "必填项错误",
  "error-expired": "有效期提示",
  "error-incorrect": "输入未通过校验",
  "error-messages": "多项纠错",
  "error-postcode": "邮编反馈",
  "error-single": "单项纠错",
  "with-errors": "核对异常",
  multiple: "多项组合",
  single: "单项",
  sortable: "按列排序",
  "sortable-custom": "自定义排序",
  responsive: "窄屏重排",
  scrolling: "横向滚动",
  "lots-of-data": "密集信息",
  numbers: "数值对齐",
  "missing-data": "缺失数据",
  "with-missing-information": "缺失信息",
  "card-with-actions": "含操作的卡片",
  "card-with-title": "卡片标题",
  "summary-card": "核对卡片",
  "summary-card-with-actions": "含操作的核对卡片",
  "task-list-statuses": "任务状态",
  "button-group": "操作组",
  "mixed-actions": "混合操作",
  "prevent-double-click": "避免重复提交",
  "with-summary-section": "附加内容摘要",
  "address-group": "地址分组",
  "input-autocomplete-attribute": "浏览器自动填写",
  "input-hint-text": "提示说明",
  "input-prefix": "字段前缀",
  "input-prefix-suffix": "字段前后缀",
  "input-prefix-suffix-error": "带前后缀时纠错",
  "input-suffix": "字段后缀",
  prefix: "字段前缀",
  suffix: "字段后缀",
  "prefix-and-suffix": "字段前后缀",
  "number-input": "数字键盘",
  "decimal-input": "小数输入",
  "with-unit": "计量单位",
  "multiple-questions": "多问同页",
  "in-progress": "标记当前进度",
  "progress-indicator": "进度指示",
  progress: "分步进度",
  "link-to-another-service": "跨服务跳转",
  ellipsis: "省略中间页",
  ellipses: "省略中间页",
  numbered: "页码导航",
  "with-inline-end-slot": "末端辅助操作",
  "with-meta": "补充信息",
  navigation: "导航入口",
  group: "组合排列",
  "multiple-tags": "多个状态",
  "in-page": "页内显示",
  "section-headings": "分组标题",
  "with-sections": "分段内容",
  expandable: "按需展开",
  "single-page": "单页布局",
  "custom-prefix": "自定义错误前缀",
  "expanding-contact-information": "按需展开联系方式",
  "all-contact-information": "多种联系方式",
  "with-actions": "带操作项",
  "with-heading": "包含标题",
  "with-hints-options": "选项提示",
  "radio-item-with-hints": "选项提示",
  "contact-details": "联系渠道",
};
const omitFamily =
  /^(?:header|footer|generic-header|exit-this-page|exit-a-page-quickly|skip-link|images|help-users-decide-when-and-where-to-get-care|equality-information|find-bsl-content|confirm-a-phone-number)$/;
const omitVariant =
  /(?:^|-)(?:server-side|client-side|disabled|no-js|no-replacement-service|without-javascript|logo|smaller|image|reverse|urgent|non-urgent|warning|button-only|small|medium|large|hintless|striped|inverse|all-colours|coloured-tags|inverse|secondary-solid|primary-card-non-clickable|secondary-card-non-clickable|without-border|without-heading|without-action|after-h1|after-service-closes|before-service-opens|heading-level|heading-size|organisational|organisation|last-page|first-page|user-research|label-page-heading|legend-page-heading|group-half|group-quarter|group-third|right-size|section-caption|caption-l|filter-third|background|error-incorrect|service-replaced|whole-service|cannot-start-yet|available-at-known-date|fixed-width|fluid-width|column-widths-custom-classes|specifying-rows|section-heading)(?:-|$)/;
const tagsWithForm = new Set(["input", "select", "textarea", "fieldset", "form", "button"]);
function categoryFor(family) {
  if (
    /^(accordion|do-and-dont-lists|summary-list|table|task-list|inset-text|details|expander|check-answers|complete-multiple-tasks)$/.test(
      family,
    )
  )
    return "data-list";
  if (/^(radios|checkboxes|cookies-page)$/.test(family)) return "toggle";
  if (family === "select") return "select";
  if (family === "tabs") return "tabs";
  if (/^(action-link|buttons?|feedback)$/.test(family)) return "button";
  if (
    /^(notification-banners?|warning-callout|warning-text|phase-banner|error-summary|cookie-banner)$/.test(
      family,
    )
  )
    return "toast";
  if (family === "tag") return "badge-avatar";
  if (
    /^(back-link|breadcrumbs|language-navigation|pagination|service-navigation|contents-list|a-to-z-page|hub-page|mini-hub)$/.test(
      family,
    )
  )
    return "navigation";
  if (/^(service-unavailable-pages|problem-with-the-service-pages|page-not-found-pages)$/.test(family))
    return "empty-loading";
  if (
    /^(panel|card|confirmation-pages?|interruption-pages?|know-that-a-page-is-up-to-date|start-page|contact-a-department-or-service-team)$/.test(
      family,
    )
  )
    return "card";
  return "input";
}
function title(slug) {
  return slug
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
function compileStyles(system, frontend, library) {
  const current = path.join(home, "public-css", system);
  fs.mkdirSync(current, { recursive: true });
  const prefix = frontend + "-frontend/dist/" + frontend;
  const directory = path.join("node_modules", prefix);
  const index = read(path.join(directory, "components/_index.scss"));
  const all = Array.from(index.matchAll(/@(?:use|forward) "([\w-]+)"/g))
    .map((row) => row[1])
    .filter((module) => !/^(header|footer|generic-header|exit-this-page|skip-link|hero)$/.test(module));
  const base =
    system === "govuk"
      ? '@use "' +
        prefix +
        '/base" with ($govuk-font-family:(Arial,sans-serif), $govuk-include-default-font-face:false);\n@use "' +
        prefix +
        '/core";\n@use "' +
        prefix +
        '/objects";\n'
      : '@use "' +
        prefix +
        '/core" with ($nhsuk-font-family:(Arial,sans-serif), $nhsuk-include-default-font-face:false,$nhsuk-images-path:"./images/");\n';
  const code =
    base +
    all.map((name) => '@use "' + prefix + "/components/" + name + '" as c-' + name + ";").join("\n") +
    (system === "govuk" ? '\n@use "' + prefix + '/overrides";\n@use "' + prefix + '/utilities";' : "") +
    "\n";
  const { css } = sass.compileString(code, {
    style: "compressed",
    loadPaths: ["node_modules"],
    logger: sass.Logger.silent,
  });
  if (css.includes("@font-face")) throw Error("Brand webfonts must be omitted");
  for (const [raw] of css.matchAll(/url\([^)]+\)/g)) {
    const icon = /^url\("\.\/images\/(nhsuk-icon-[\w-]+\.svg)"\)$/.exec(raw)?.[1];
    if (!icon) throw Error("Unexpected stylesheet asset " + raw.slice(0, 60));
    fs.mkdirSync(path.join(current, "images"), { recursive: true });
    fs.copyFileSync(path.join(directory, "assets/images", icon), path.join(current, "images", icon));
  }
  const license = system === "govuk" ? "LICENSE.txt" : "LICENSE";
  fs.copyFileSync(path.join(home, "sources", library, "src", license), path.join(current, "LICENSE"));
  fs.writeFileSync(path.join(current, "components.scss"), code);
  fs.writeFileSync(path.join(current, "components.css"), css.replaceAll("\r\n", "\n").trim() + "\n");
}
function components(system, frontend, library, repo, prefix) {
  const src = path.join(home, "sources", repo);
  const fileRoot = path.join(src, "src", prefix);
  const spec = {
    ...JSON.parse(read(path.join(src, "ref.json"))),
    license: "MIT",
    notes:
      "从官方设计手册的 Nunjucks 示例调用原版组件宏，保留 HTML 结构与前端增强行为。使用 Arial 系统字体，去掉文档站外框、品牌标识和外部流程。预览只演示本地输入与交互，表单不会提交。",
  };
  const dist = path.resolve("node_modules", frontend + "-frontend", "dist");
  const env = new nunjucks.Environment(
    new nunjucks.FileSystemLoader(
      [
        dist,
        path.join(dist, frontend),
        path.join(dist, frontend, "components"),
        path.join(dist, frontend, "macros"),
      ],
      { watch: false },
    ),
    { autoescape: true },
  );
  const files = fs
    .readdirSync(fileRoot, { recursive: true })
    .filter((file) => /^(?:components|patterns)\/[^/]+\/[^/]+\/index\.njk$/.test(file))
    .sort();
  const accepted = [],
    failed = [];
  const seen = new Set();
  compileStyles(system, frontend, library);
  for (const filename of files) {
    const [zone, family, detail] = filename.split("/");
    const file = prefix + filename;
    try {
      if (omitFamily.test(family) || !names[family] || omitVariant.test(detail))
        throw Error("Context, brand asset or styling only");
      const text = read(path.join(fileRoot, filename))
        .replace(/^---\r?\n[\s\S]+?\r?\n---\r?\n/, "")
        .replace(/{%\s*extends\s+["'][^"']+["']\s*%}/g, "");
      if (
        /{%\s*(?:include|extends)\b|<(?:script|img|picture|iframe)\b|\b(?:mock|fixture|fake)\b|<\s*body/i.test(
          text,
        )
      )
        throw Error("Requires host layout");
      const rendered = env.renderString(text).trim();
      if (
        !rendered ||
        /<(?:iframe|script|img|object|embed|audio|video|link|body|main)\b|(?:background-image|url\(|<form\b[^>]*enctype|on(?:mouse|click|change|error|load|input)\w*=|javascript:|data:image|class="[^"]*(?:nhsuk-logo|govuk-header|govuk-footer)|\.woff)|(?:\$|<)undefined/i.test(
          rendered,
        )
      )
        throw Error("Unresolved content or active assets");
      let hasForm = false;
      const root = parseFragment(rendered);
      const visit = (node) => {
        if (tagsWithForm.has(node.tagName)) hasForm = true;
        if (node.tagName === "form")
          node.attrs = node.attrs.filter((attr) => !["action", "target", "method"].includes(attr.name));
        if (node.tagName === "a") {
          const href = node.attrs.find((attr) => attr.name === "href");
          if (href && !href.value.startsWith("#")) href.value = "#";
        }
        for (const child of node.childNodes || []) visit(child);
      };
      visit(root);
      const markup = serialize(root)
        .replace(/^\s+$/gm, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      if (!markup || !markup.includes(frontend + "-")) throw Error("Missing public component");
      const structural = markup
        .replace(/\s+(?:for|id|name|value|aria-(?:label|describedby|controls|labelledby))="[^"]*"/g, "")
        .replace(/>[^<]*</g, "><")
        .replace(/\s+/g, " ")
        .trim();
      if (seen.has(structural)) throw Error("Equivalent template");
      seen.add(structural);
      const category = categoryFor(family);
      const format = ["button", "badge-avatar"].includes(category)
        ? "fit"
        : zone === "patterns" || ["data-list", "navigation", "tabs"].includes(category)
          ? "canvas"
          : "panel";
      const id = (zone === "patterns" ? "pattern-" : "") + family + "-" + detail;
      const variant = variants[detail] || title(detail);
      const name = title(family) + " · " + title(detail);
      const zhName = names[family] + " · " + variant;
      const sourceName = system === "govuk" ? "GOV.UK" : "NHS";
      const summary = hasForm
        ? "在 " +
          sourceName +
          " 的" +
          names[family] +
          "示例中，观察字段标签、选择反馈和说明文字如何随可用空间排列。"
        : "查看 " +
          sourceName +
          " 的" +
          names[family] +
          "示例，比较不同窗口中标题、主要信息和后续操作的顺序。";
      const style =
        "#specimen { color:" +
        (system === "govuk" ? "#0b0c0c" : "#212b32") +
        "; font-family:Arial,sans-serif; line-height:1.4; overflow-wrap:anywhere; }\n#specimen > :last-child { margin-bottom:0; }\n#specimen fieldset { min-width:0; }\n#specimen ." +
        frontend +
        "-grid-row { margin-inline:0; }\n#specimen ." +
        frontend +
        "-grid-row > * { padding-inline:0; }\n";
      const code =
        'import "../../_shared/public-services/' +
        system +
        '/components.css";\nimport { initAll } from "' +
        frontend +
        '-frontend";\n\ndocument.body.classList.add("js-enabled","' +
        frontend +
        '-frontend-supported");\nconst region=document.getElementById("specimen");\nregion.addEventListener("submit",event=>event.preventDefault());\ninitAll();\n';
      accepted.push({
        key: system,
        id,
        family: title(family).replaceAll(" ", ""),
        detail: title(detail).replaceAll(" ", ""),
        format,
        name,
        zhName,
        summary,
        category,
        file,
        code,
        vanilla: true,
        css: style,
        markup,
      });
    } catch (error) {
      failed.push([file, error.message.trim().split("\n").at(-1)?.trim().slice(0, 100)]);
    }
  }
  fs.writeFileSync(
    path.join(home, "pools", system + ".json"),
    JSON.stringify({ spec, accepted, failed }),
  );
  const reasons = {};
  for (const [, why] of failed) reasons[why] = (reasons[why] || 0) + 1;
  console.log(
    system,
    files.length,
    "eligible",
    accepted.length,
    "skipped",
    Object.entries(reasons)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8),
  );
}
if (!requested || requested === "govuk") components("govuk", "govuk", "govuk", "govsite", "src/");
if (!requested || requested === "nhs")
  components("nhs", "nhsuk", "nhs", "nhsmanual", "app/views/design-system/");
