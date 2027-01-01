import { editorial } from "./editorial.mjs";
// UI Lab adaptations. Keep the project's real form controls and handlers.
// No demo state, placeholder screens or simulated successful operations.
import { draft } from "./composition.mjs";
import { reference } from "../server/component-catalog.mjs";

const map = "generative-canvas/magic-dotted-map",
  switcher = "tabs/sliding-segmented",
  fluid = "tabs/an-fluid-tabs",
  steps = "dialog/rep-live-emil-steps",
  action = "button/async-state-button",
  stroke = "button/rep-live-hover-draw-outline",
  material = "button/cui-metal-button",
  slots = "input/rb-code-slots";
const tokens = (id) => reference(id).styleReference?.declarations || {};
const geometry = [
  "principle/book-spacing-group",
  "quality-rule/book-group-spacing",
  "principle/action-hierarchy",
];
const typeRules = [
  "principle/book-contrast",
  "principle/calibrate-design-language",
];
const parts = {
  methods: [switcher, fluid, "tabs/cui-direction-tabs"],
  submit: [action, material, stroke],
  button: [
    action,
    material,
    stroke,
    "button/rep-live-hover-spotlight",
    "button/sui-magnetic-btn",
  ],
  login: [switcher, steps, action],
  fields: [steps, action, slots],
  field: [slots, "input/ou-password-strength"],
  image: ["gallery/shared-element-lightbox", "gallery/rb-masonry"],
  list: ["data-list/virtual-filter-table", "data-list/sui-pinned-list"],
  nav: [
    "navigation/rep-vercel-breadcrumb-switcher",
    "navigation/rb-line-sidebar",
  ],
  toolbar: [
    "toolbar/floating-selection-toolbar",
    "toolbar/dynamic-expandable-toolbar",
  ],
  panel: ["card/rb-spotlight-card", "card/rep-live-acet-comet-card"],
  link: ["navigation/rep-live-hover-reveal-links"],
};
export function matchesFor(t, intent = "") {
  const refs = parts[t.role] || [];
  if (t.auth && ["login", "page"].includes(t.role)) {
    const order = /分步|逐步|先.*再/.test(intent)
      ? [steps, switcher, action]
      : [switcher, action, steps];
    return t.parts.intro ? [...order, map] : order;
  }
  if (t.parts.image || t.role === "image")
    return ["gallery/shared-element-lightbox", "gallery/rb-masonry"];
  if (!t.auth && t.role === "page") return [...parts.nav, ...parts.toolbar];
  return refs;
}
// The shared indicator is tied to the native, mutually exclusive selected state.
// Its movement can be interrupted without changing the underlying selection.
function methods(add, slot, mode) {
  const item = " > button",
    selected = item + ":is([aria-pressed=true],[aria-selected=true])";
  const base = tokens(mode === 2 ? fluid : switcher);
  const radius = base["border-radius"] || "24px";
  add(
    slot,
    "position:relative;isolation:isolate;display:flex;gap:0;align-items:stretch;box-sizing:border-box;min-width:0;max-width:100%;background:transparent;box-shadow:none;border:0;overflow:visible",
  );
  add(
    slot,
    "position:relative;z-index:1;flex:1 1 0;min-width:0;min-height:42px;padding:6px 8px;background:transparent;border:0;box-shadow:none;font-size:14px;font-weight:500;color:#52615d;white-space:nowrap",
    item,
  );
  add(
    slot,
    "font-weight:700;color:#093e33;background:transparent;box-shadow:none",
    selected,
  );
  add(
    slot,
    "outline-offset:2px;outline:2px solid #88704a",
    item + ":focus-visible",
  );
  if (mode === 0 || mode === 2) {
    const dark = mode === 0;
    add(
      slot,
      "padding:" +
        (base.padding || "4px") +
        ";border-radius:" +
        radius +
        ";background:" +
        (dark ? "#e9f1ee" : "#eef0f1"),
    );
    add(
      slot,
      'content:"";position:absolute;z-index:0;inset:4px auto 4px 4px;width:calc(50% - 4px);pointer-events:none;border-radius:' +
        radius +
        ";background:" +
        (dark ? "#073d35" : base["background-color"] || "#fff") +
        ";box-shadow:" +
        (base["box-shadow"] || "0 1px 2px #0001"),
      "::before",
    );
    add(slot, "color:" + (dark ? "white" : "#12382f"), selected);
    add(
      slot,
      "transform:translateX(100%)",
      ":has(> button:nth-child(2):is([aria-pressed=true],[aria-selected=true]))::before",
    );
    add(
      slot,
      "transition:transform 240ms cubic-bezier(.22,1,.36,1)",
      "::before",
      "motion",
    );
  } else if (mode === 1) {
    add(
      slot,
      "padding:0;border-radius:0;gap:24px;justify-content:start;border-bottom:1px solid #d9e0de",
    );
    add(
      slot,
      "flex:0 1 auto;border-radius:0;padding:0 0 10px;min-height:40px;font-size:15px",
      item,
    );
    add(slot, "box-shadow:inset 0 -3px #08745f;color:#075843", selected);
  } else {
    add(slot, "gap:10px;border-radius:0;padding:0");
    add(
      slot,
      "display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid #d6dfdc;border-radius:10px;min-height:48px",
      item,
    );
    add(
      slot,
      'content:"";width:11px;height:11px;border:1px solid #81918b;border-radius:50%;box-sizing:border-box',
      item + "::before",
    );
    add(
      slot,
      "background:#ebfaf5;border-color:#10735e;color:#074336",
      selected,
    );
    add(
      slot,
      "background:#08745f;border-color:#08745f;box-shadow:inset 0 0 0 2px white",
      selected + "::before",
    );
  }
  add(
    slot,
    "transition:color 110ms ease,background-color 130ms ease,box-shadow 160ms ease",
    item,
    "motion",
  );
}
function submit(add, slot, i) {
  const palette = tokens(
    [action, material, stroke, "button/rep-live-hover-spotlight"][i % 4],
  );
  const radius = palette["border-radius"] || "10px";
  const themes = [
    "background:#075b4a;color:#fff;border-radius:" +
      radius +
      ";box-shadow:0 4px 10px -6px #16453c9e",
    "background:linear-gradient(#fff," +
      (palette["background-color"] || "#f4f5f4") +
      ");color:" +
      (palette.color || "#1f2321") +
      ";border:1px solid #b4bdb9;border-radius:10px;box-shadow:0 2px 0 #a4aeaa,inset 0 0 0 2px white",
    "background:#fff;color:#103e33;border:1px solid #085b4c;border-radius:5px;box-shadow:none",
    "background:" +
      (palette["background-color"] || "#121818") +
      ";color:#fff;border-radius:99px;box-shadow:none",
    "background:#122923;color:white;border-radius:0;box-shadow:none",
  ];
  add(
    slot,
    "position:relative;min-height:46px;max-width:100%;padding-inline:18px;box-sizing:border-box;font-weight:650;letter-spacing:.025em;" +
      themes[i % themes.length],
  );
  add(
    slot,
    "transition:background-color .14s ease,box-shadow .14s ease,transform .12s ease",
    "",
    "motion",
  );
  add(
    slot,
    "transform:translateY(1px) scale(.99)",
    ":active:not(:disabled)",
    "motion",
  );
  add(slot, "outline:2px solid #aa4416;outline-offset:3px", ":focus-visible");
  add(slot, "opacity:.7;cursor:progress", ":disabled");
  if (i === 2) {
    add(
      slot,
      'content:"";pointer-events:none;position:absolute;inset:-1px;border-radius:inherit;box-shadow:inset 0 0 0 2px #08715b;clip-path:inset(0 100% 0 0)',
      "::before",
    );
    add(
      slot,
      "clip-path:inset(0 0 0 0);transition:clip-path 240ms ease",
      ":hover:not(:disabled)::before",
      "hover",
    );
  }
  if (i === 3) {
    add(
      slot,
      "background:radial-gradient(ellipse at var(--uil-px,45%) 45%,#235950,transparent 58%),#101a18",
      ":hover:not(:disabled)",
      "hover",
    );
  }
  if (i === 0 || i === 4) {
    add(
      slot,
      "background:#06463a;transform:none;box-shadow:0 6px 16px -7px #073e37a0",
      ":hover:not(:disabled)",
      "hover",
    );
    add(
      slot,
      "transition:translate .18s ease",
      " > span:last-child[aria-hidden=true]",
      "motion",
    );
    add(
      slot,
      "translate:4px 0",
      ":hover:not(:disabled) > span:last-child[aria-hidden=true]",
      "hover",
    );
  }
}
function fields(add, slot, i) {
  add(slot, "min-width:0;box-sizing:border-box");
  add(
    slot,
    "font-size:13px;font-weight:600;color:#344440;line-height:1.6",
    " > label",
  );
  const box = " > div:has(input)";
  const surfaces = [
    "background:#f3f7f5;border:1px solid #e1e9e5;border-radius:10px",
    "background:transparent;border:0;border-bottom:1px solid #84978e;border-radius:0",
    "background:white;border:1px solid #b6c3be;border-radius:8px",
    "background:#f8faf9;border:1px solid #cddad5;border-radius:99px",
  ];
  add(
    slot,
    "min-width:0;min-height:46px;box-sizing:border-box;" + surfaces[i % 4],
    box,
  );
  add(
    slot,
    "min-width:0;max-width:100%;font-size:15px;color:#132b26",
    box + " input",
  );
  add(slot, "font-size:16px", box + " input", "phone");
  add(
    slot,
    "font-size:16px;letter-spacing:.17em",
    box + " input[autocomplete=one-time-code]",
  );
  add(
    slot,
    "letter-spacing:normal;font-size:14px",
    box + " input::placeholder",
  );
  add(
    slot,
    "border-color:#137362;box-shadow:0 0 0 3px #117c6819",
    box + ":focus-within",
  );
  add(
    slot,
    "border-color:#b03829;box-shadow:0 0 0 2px #b038290d",
    box + ":has([aria-invalid=true])",
  );
  add(
    slot,
    "transition:box-shadow .13s ease,border-color .13s ease",
    box,
    "motion",
  );
  if (i === 2) {
    add(
      slot,
      "display:grid;grid-template-columns:minmax(64px,auto) minmax(0,1fr);column-gap:12px;align-items:center",
      "",
      "wide",
    );
    add(slot, "margin:0;min-width:64px", " > label", "wide");
    add(slot, "grid-column:2", " > p", "wide");
  }
}
function auth(t, i, amount) {
  const isPage = t.role === "page",
    big = amount >= 67;
  const row = i === 1,
    progressive = i === 2 && t.stepReady;
  const split = i === 0 && !!t.parts.intro && big;
  const editorial = i === 3,
    center = i === 4;
  const title = split
    ? "航线分栏"
    : row
      ? big
        ? "横向快登"
        : "标签并排"
      : progressive
        ? "分步登录"
        : editorial
          ? "单栏工作区"
          : center
            ? "紧凑居中"
            : "清晰分组";
  const why = split
    ? "左侧保留欢迎语和品牌，右侧集中输入。小屏收回单列。"
    : row
      ? big
        ? "账号与凭据并排，减少垂直移动。窄屏恢复纵向。"
        : "将标签放到输入框左侧，减少纵向扫描距离。"
      : progressive
        ? "先输入账号，再选用密码或短信。可以退回修改，最终由原表单校验。"
        : editorial
          ? "弱化容器，突出登录方式和提交操作。"
          : center
            ? "收紧字段间距，居中提示，保留完整的错误位置。"
            : "放大标题与分组间距，将说明留在操作旁。";
  const slot = t.parts.panel ? "panel" : t.parts.form ? "form" : "self";
  const { v, add } = draft(
    t,
    title,
    why,
    [
      ...(split ? [map] : []),
      ...(progressive ? [steps] : []),
      ...(t.parts.methods
        ? [i === 0 ? "tabs/cui-direction-tabs" : switcher]
        : []),
      action,
    ],
    geometry,
  );
  if (isPage) {
    const colors = [
      "#e7f0ed",
      "#f6f5ef",
      "#eff6f4",
      "#fff",
      "#f3f4f5",
      "#faf9f6",
    ];
    add(
      "page",
      "background:" +
        colors[i % 6] +
        ";display:flex;flex-direction:column;min-height:100svh",
    );
    add(
      "header",
      "padding:clamp(20px,3vw,46px);align-items:center;min-height:72px",
    );
    add(
      "main",
      "min-width:0;padding:26px clamp(16px,3.4vw,50px);align-items:center;justify-content:center;display:flex;flex:1",
    );
    add("footer", "margin-top:10px;padding-bottom:32px;gap:0 20px");
    if (i === 3 && big && t.parts.brand) {
      add(
        "page",
        "display:grid;grid-template-columns:minmax(0,1fr) minmax(470px,1fr);grid-template-rows:1fr auto;align-items:stretch",
        "",
        "wide",
      );
      add(
        "header",
        "grid-column:1;grid-row:1/3;display:flex;flex-direction:column;align-items:start;justify-content:center;color:#ecfff7;background:radial-gradient(ellipse at 33% 59%, #246f58, transparent 56%),#092f2b;position:relative;isolation:isolate;overflow:hidden;padding:7vw;gap:24px",
        "",
        "wide",
      );
      add(
        "brand",
        "display:flex;flex-direction:column;align-items:flex-start;gap:32px",
        "",
        "wide",
      );
      add(
        "brand",
        "width:min(25vw,345px);height:auto;filter:drop-shadow(0 32px 26px #001c1a48)",
        " > svg",
        "wide",
      );
      add(
        "brand",
        "font-size:clamp(38px,5vw,90px);letter-spacing:-.055em;line-height:1.04;color:#fff",
        " > span",
        "wide",
      );
      add(
        "caption",
        "font-size:18px;color:#bdeddb;display:block;letter-spacing:.16em",
        "",
        "wide",
      );
      add(
        "footer",
        "grid-column:2;text-align:center;flex-wrap:wrap;justify-content:center;padding:16px 24px",
        "",
        "wide",
      );
      v.name = "品牌工作区";
      v.reason =
        "放大原有的品牌形象，在另一侧独立完成登录。窄屏时恢复原来的页眉。";
    }
  }
  if (slot !== "form") {
    add(
      slot,
      "box-sizing:border-box;max-width:100%;width:min(100%, " +
        (center ? 388 : 456) +
        "px);padding:clamp(22px,3vw,40px);background:white;color:#132925;border:1px solid #12282015;border-radius:" +
        (center ? "16" : "22") +
        "px;box-shadow:0 16px 60px -28px #103e352a,0 2px 6px #142b2206",
    );
    if (editorial)
      add(
        slot,
        "box-shadow:none;border-color:transparent;" +
          (isPage ? "padding-inline:10px;" : "border-radius:8px;"),
      );
  }
  add(
    "title",
    "font-weight:700;font-size:" +
      (center ? "25" : "31") +
      "px;letter-spacing:-.035em;line-height:1.25;color:#122c24",
  );
  add(
    "subtitle",
    "font-size:14px;color:#566660;margin-top:8px;line-height:1.6",
  );
  add(
    "intro",
    "text-align:" +
      (center || progressive ? "center" : "left") +
      ";margin-bottom:22px",
  );
  add("methods", "margin:0 0 6px");
  if (t.parts.methods)
    methods(
      add,
      "methods",
      i === 0 || editorial ? 1 : center ? 3 : i === 1 ? 2 : 0,
    );
  add("form", "display:block;min-width:0");
  for (let n = 1; n <= 5; n++) {
    const field = "field" + n;
    if (!t.parts[field]) continue;
    fields(add, field, editorial ? 1 : row && !big ? 2 : center ? 3 : 0);
    add(field, "margin-top:" + (center ? 14 : 20) + "px");
  }
  submit(add, "submit", editorial ? 4 : progressive ? 3 : 0);
  add("submit", "margin-top:22px;width:100%");
  add("hint", "margin:10px 0 0;font-size:12px;line-height:1.55;color:#566760");
  add("assist", "margin-top:4px");
  if (split) {
    add(
      slot,
      "width:min(100%,960px);padding:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(398px,1.045fr);grid-template-rows:auto 1fr auto;align-items:start;overflow:hidden;border-radius:24px;box-shadow:0 22px 72px -35px #0d433653",
      "",
      "wide",
    );
    add(
      "intro",
      "margin:0;padding:54px 40px;grid-column:1;grid-row:1/4;align-self:stretch;position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 110% 90%,#0c735c,transparent 80%),linear-gradient(135deg,#062d2b,#0e453c);min-height:466px",
      "",
      "wide",
    );
    add(
      "intro",
      'content:"";position:absolute;pointer-events:none;inset:39% -12% 5% -12%;background:var(--uil-world) center center/contain no-repeat;opacity:.85;z-index:-1',
      "::before",
      "wide",
    );
    add(
      "intro",
      'content:"";position:absolute;pointer-events:none;inset:0;z-index:-2;background-image:linear-gradient(#adf3d711 1px,transparent 1px),linear-gradient(90deg,#adf3d711 1px,transparent 1px);background-size:42px 42px;mask-image:linear-gradient(transparent,#000)',
      "::after",
      "wide",
    );
    add(
      "title",
      "font-size:clamp(34px,3.4vw,52px);color:white;letter-spacing:-.045em;line-height:1.18",
      "",
      "wide",
    );
    add("subtitle", "margin-top:14px;color:#c0e3d9;font-size:15px", "", "wide");
    for (const k of ["methods", "form", "assist"])
      add(
        k,
        "grid-column:2;margin-inline:clamp(28px,3.25vw,52px);min-width:0",
        "",
        "wide",
      );
    add("methods", "margin-top:44px", "", "wide");
    add("assist", "margin-bottom:24px", "", "wide");
  }
  if (row && big && t.parts.field2) {
    add(
      slot,
      "width:min(100%,810px);padding:42px 46px 26px;display:grid;align-items:center;grid-template-columns:1fr minmax(250px,auto);gap:12px 24px;border-radius:14px",
      "",
      "wide",
    );
    add("intro", "margin-bottom:0", "", "wide");
    add("methods", "width:260px;margin:0;justify-self:end", "", "wide");
    add(
      "form",
      "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:22px;grid-column:1/-1;align-items:start;align-self:stretch",
      "",
      "wide",
    );
    for (const k of ["notice", "hint", "submit", "assist"])
      add(k, "grid-column:1/-1", "", "wide");
    add("submit", "margin-top:26px", "", "wide");
    add("hint", "text-align:center", "", "wide");
    add("assist", "justify-content:center;margin-top:0", "", "wide");
  }
  if (progressive) add("form", "--uil-step:yes");
  return v;
}
const routes = [
  {
    name: "共享滑块",
    why: "沿用当前选中状态，切换时只移动一个指示面。",
    ref: switcher,
  },
  {
    name: "文字页签",
    why: "去掉灰色底槽，留一条对齐当前方式的短线。",
    ref: "tabs/cui-direction-tabs",
  },
  {
    name: "轻浮分段",
    why: "保留较轻的灰底和白色滑块，强调连续切换。",
    ref: fluid,
  },
  {
    name: "双选项",
    why: "用独立边界和选择点同时标识当前方式。",
    ref: "tabs/chromatic-segmented-capsule",
  },
];
const buttons = [
  {
    name: "主操作",
    why: "加深主操作色，保持原有提交和忙碌状态。",
    ref: action,
  },
  { name: "实体按键", why: "用浅色表面和底部厚度提示按下。", ref: material },
  { name: "描线确认", why: "常态弱化填色，悬停时加强内缘。", ref: stroke },
  {
    name: "聚光胶囊",
    why: "在深色按钮内移动局部高光，文字位置保持不动。",
    ref: "button/rep-live-hover-spotlight",
  },
  {
    name: "直角工具条",
    why: "强调边线对齐，退出时回到静止位置。",
    ref: action,
  },
];
function basic(t, i, amount) {
  if (t.role === "page" && t.parts.article && t.parts.figure)
    return editorial(t, i);
  if (t.role === "panel" && t.parts.image) {
    const k = i % 4,
      { v, add } = draft(
        t,
        ["相纸留边", "图注并排", "深色相框", "横向裁切"][k],
        "只改选中的相片区，点击照片仍可放大。",
        ["gallery/shared-element-lightbox"],
        typeRules,
      );
    const box = t.parts.photo ? "photo" : "self";
    if (k === 0)
      add(box, "padding:13px;background:#fff;box-shadow:0 8px 30px #20160d1f");
    if (k === 1) {
      add(
        box,
        "display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:0;background:#fff",
      );
      add(
        "captionText",
        "margin:0;writing-mode:vertical-rl;font-size:16px;letter-spacing:.06em",
      );
    }
    if (k === 2) {
      add(
        box,
        "padding:16px;background:#121919;box-shadow:0 9px 40px #18131533",
      );
      add("captionText", "color:white");
    }
    if (k === 3)
      add(
        "image",
        "aspect-ratio:4/3;width:100%;max-height:54svh;height:auto;object-fit:cover;object-position:50% 23%",
      );
    return v;
  }

  const { role } = t;
  if (["submit", "button"].includes(role)) {
    const k = i % buttons.length,
      x = buttons[k];
    const { v, add } = draft(
      t,
      x.name,
      x.why,
      [x.ref],
      [
        "principle/action-hierarchy",
        "interaction/map-emil-7-practical-animation-tips-2",
      ],
    );
    submit(add, "self", k);
    if (!t.auth) add("self", "min-height:40px;padding-inline:16px");
    return v;
  }
  if (role === "methods") {
    const k = i % 4,
      x = routes[k];
    const { v, add } = draft(
      t,
      x.name,
      x.why,
      [x.ref],
      ["principle/functional-motion", "principle/frequent-actions"],
    );
    methods(add, "self", k);
    if (t.controls?.buttons !== 2) add("self", "display:none", "::before");
    return v;
  }
  if (role === "field" && t.auth) {
    const { v, add } = draft(
      t,
      ["内嵌输入", "底线输入", "标签在左", "胶囊输入"][i % 4],
      [
        "用轻量底色标明输入范围。",
        "让文字优先，聚焦时强调底线。",
        "桌面输入框和标签保持一行。",
        "在触控区域保留清晰的圆弧轮廓。",
      ][i % 4],
      t.parts.input2 ? [slots] : [],
      ["recipe/book-input-inset", "quality-rule/book-group-spacing"],
    );
    fields(add, "self", i % 4);
    return v;
  }
  if (role === "fields" && t.auth && t.stepReady) {
    const { v, add } = draft(
      t,
      ["横排录入", "分步验证", "对齐标签", "紧凑录入"][i % 4],
      [
        "空间足够时两个字段同排。",
        "先确认账号，再完成身份校验。",
        "标签与输入同行，方便纵向快速扫描。",
        "缩短组内间距，保留错误提示空间。",
      ][i % 4],
      i === 1 ? [steps] : [action],
      geometry,
    );
    if (i === 1) {
      add("form", "--uil-step:yes");
      return v;
    }
    for (const f of ["field1", "field2"]) {
      fields(add, f, i === 2 ? 2 : i === 3 ? 1 : 0);
      add(f, "margin-top:" + (i === 3 ? 12 : 18) + "px");
    }
    if (i === 0) {
      add(
        "self",
        "container-type:inline-size;display:flex;flex-wrap:wrap;gap:0 16px",
      );
      for (const f of ["field1", "field2"])
        add(f, "flex:1 1 260px;min-width:0");
      for (const k of ["submit", "notice", "hint"]) add(k, "flex:0 0 100%");
    }
    return v;
  }
  const k = i % 4;
  if (["heading", "brand", "link", "text"].includes(role)) {
    const { v, add } = draft(
      t,
      ["中轴", "强调线", "紧凑排版", "舒展排版"][k],
      "在原有内容上调整对齐、阅读节奏与字形层级。",
      [],
      ["principle/calibrate-design-language"],
    );
    add(
      "self",
      [
        "text-align:center;justify-content:center;letter-spacing:.035em",
        "border-inline-start:3px solid #0a8264;padding-inline-start:14px;text-align:start",
        "text-align:start;font-weight:600;line-height:1.32;letter-spacing:-.02em",
        "text-align:start;letter-spacing:.08em;line-height:1.8",
      ][k],
    );
    if (role === "heading") {
      add(
        t.parts.title ? "title" : "self",
        "font-size:" +
          ["32", "30", "25", "37"][k] +
          "px;line-height:1.25;letter-spacing:-.025em",
      );
      add("subtitle", "margin-top:" + (k === 2 ? 3 : 10) + "px");
    }
    if (role === "brand")
      add(
        "self",
        [
          "display:flex;flex-direction:column;gap:5px",
          "display:flex;gap:16px",
          "display:flex;gap:6px",
          "display:flex;gap:18px;align-items:center",
        ][k],
      );
    return v;
  }
  if (role === "image") {
    const { v, add } = draft(
      t,
      ["方幅裁切", "完整原图", "宽幅封面", "纵向特写"][k],
      "沿用原图片资源，比较不同裁切范围。",
      [],
      ["principle/calibrate-design-language"],
    );
    add(
      "self",
      "max-width:100%;height:auto;object-fit:" +
        (k === 1 ? "contain" : "cover") +
        ";aspect-ratio:" +
        ["1", "auto", "16/9", "4/5"][k] +
        ";border-radius:" +
        ["12", "0", "18", "8"][k] +
        "px",
    );
    return v;
  }
  if (role === "field") {
    const { v, add } = draft(
      t,
      ["内嵌输入", "底线输入", "描边输入", "圆角输入"][k],
      "聚焦时显示额外的边缘提示。",
      [],
      ["recipe/book-input-inset"],
    );
    add(
      "self",
      "max-width:100%;padding:10px 14px;border-radius:" +
        ["8", "0", "4", "24"][k] +
        "px;border:1px solid #8f9c98;background:" +
        (k === 0 ? "#f1f6f5" : "#fff") +
        ";color:#182820",
    );
    if (k === 1) add("self", "border-width:0 0 1px");
    add(
      "self",
      "outline:2px solid #08745f;outline-offset:1px",
      ":focus-visible",
    );
    return v;
  }
  const row = ["nav", "toolbar", "header", "footer"].includes(role);
  const block = draft(
    t,
    (row
      ? ["中间对齐", "两端分布", "纵向排列", "紧凑折行"]
      : ["自适应网格", "阅读单列", "主次分栏", "紧凑清单"])[k],
    "重排已有部件，保留链接、字段和事件。空间不足时回到单列。",
    [],
    geometry,
  );
  const v = block.v;
  const add = (key, css, ...args) =>
    block.add(
      t.role === "page" && key === "self" && t.parts.main ? "main" : key,
      css,
      ...args,
    );
  if (row)
    add(
      "self",
      "display:flex;flex-wrap:wrap;align-items:center;justify-content:" +
        ["center", "space-between", "flex-start", "flex-start"][k] +
        ";gap:" +
        ["22", "16", "12", "6"][k] +
        "px;flex-direction:" +
        (k === 2 ? "column" : "row") +
        ";padding:16px",
    );
  else {
    add(
      "self",
      "display:grid;grid-template-columns:1fr;gap:" +
        ["22", "30", "24", "8"][k] +
        "px;padding:clamp(14px,3vw,42px);max-width:100%;box-sizing:border-box",
    );
    if (k === 0 || k === 2)
      add(
        "self",
        "grid-template-columns:" +
          (k === 0
            ? "repeat(auto-fit,minmax(min(280px,100%),1fr))"
            : "minmax(0,2fr) minmax(0,1fr)"),
        "",
        "wide",
      );
    if (k === 1) add("self", "width:min(92%,720px);margin-inline:auto");
    if (k === 3)
      add(
        "self",
        "border-bottom:1px solid #80808036;padding-block:8px",
        " > :not(script):not(style)",
      );
    if (t.parts.title) add("title", "grid-column:1/-1");
  }
  return v;
}
function refine(t, i) {
  const k = i % 4;
  const { v, add } = draft(
    t,
    ["留白", "墨色", "细边", "圆润"][k],
    "沿用原结构，只调整当前范围的视觉细节。",
    [],
    typeRules,
  );
  const part = t.parts.panel ? "panel" : "self";
  const btn = ["button", "submit"].includes(t.role);
  const flat = ["heading", "link", "text", "brand"].includes(t.role);
  if (flat) {
    add(
      part,
      [
        "letter-spacing:.06em;font-weight:600",
        "letter-spacing:-.02em;text-decoration:underline;text-underline-offset:5px",
        "text-align:center;line-height:1.5",
        "font-weight:700;word-spacing:.15em",
      ][k],
    );
    return v;
  }
  const px = parseFloat(t.visual?.radius) || 0;
  add(
    part,
    [
      "border-radius:" +
        Math.min(30, px + 5) +
        "px;box-shadow:0 18px 48px -18px #21594842",
      btn
        ? "background:#103e36;color:white;border-radius:9px"
        : "box-shadow:inset 0 0 0 2px #1c6c5b;letter-spacing:.02em",
      "border-radius:6px;box-shadow:0 0 0 1px #798e8a3d,0 3px 6px #0010100a",
      "border-radius:" +
        (btn ? "48" : "30") +
        "px;box-shadow:0 10px 35px -12px #0a181f48",
    ][k],
  );
  if (t.parts.title)
    add(
      "title",
      "letter-spacing:-.03em;font-size:" + ["29", "32", "26", "30"][k] + "px",
    );
  return v;
}

export function localOptions(t, amount, intent) {
  const authScope =
    t.auth && ["login", "page"].includes(t.role) && t.parts.panel;
  const count =
    amount < 34
      ? 4
      : authScope
        ? 6
        : ["button", "submit"].includes(t.role)
          ? 5
          : 4;
  const pool = Array.from({ length: count }, (_, i) =>
    amount < 34
      ? refine(t, i)
      : authScope
        ? authOption(i)
        : basic(t, i, amount),
  );
  function authOption(i) {
    const option = auth(t, i, amount);
    if (i === 5 && amount >= 67) {
      // A retained title column with the original form beside it, no illustration.
      const { v, add } = draft(
        t,
        "侧栏索引",
        "将标题和登录方式放在左侧，输入与操作集中在右侧。",
        [switcher, action],
        geometry,
      );
      add(
        "panel",
        "padding:38px;width:min(100%,820px);display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);grid-template-rows:auto 1fr auto;column-gap:44px;align-items:start;border-radius:18px;box-shadow:0 10px 48px #18372f17",
        "",
        "wide",
      );
      add("intro", "grid-column:1;grid-row:1;margin-bottom:18px", "", "wide");
      add(
        "methods",
        "grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:6px;padding:0;background:transparent",
        "",
        "wide",
      );
      add(
        "methods",
        "min-height:42px;text-align:left;padding-inline:12px",
        " > button",
        "wide",
      );
      add(
        "methods",
        "background:#e0f4ed;color:#0b4e42",
        " > button[aria-pressed=true]",
        "wide",
      );
      add("form", "grid-column:2;grid-row:1/3;margin-top:-20px", "", "wide");
      add("assist", "grid-column:2;grid-row:3", "", "wide");
      submit(add, "submit", 0);
      return v;
    }
    return option;
  }
  const intentTokens = Array.from(
    String(intent || "").matchAll(
      /分步|逐步|横向|横排|并排|紧凑|品牌|分栏|地图|左右|简洁|圆角|胶囊|描线|聚光|标签|按键|底线|实体|直角|中轴|单栏|侧栏/g,
    ),
    (m) =>
      ({ 逐步: "分步", 并排: "横", 左右: "分栏", 地图: "航线", 简洁: "紧凑" })[
        m[0]
      ] || m[0],
  );
  const score = (v) =>
    intentTokens.reduce(
      (n, token) =>
        n + (v.name.includes(token) ? 4 : v.reason.includes(token) ? 1 : 0),
      0,
    );
  return pool.sort((a, b) => score(b) - score(a));
}
