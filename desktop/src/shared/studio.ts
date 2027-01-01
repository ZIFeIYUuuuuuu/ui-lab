import { z } from "zod";
const hue = z.string().regex(/^#[\da-f]{6}$/i);
const num = (lo: number, hi: number) => z.number().int().min(lo).max(hi);
const name = z.string().trim().min(1).max(42);
const id = z.string().uuid();
const note = z.string().trim().min(1).max(320);
export const theme = z
  .object({
    name,
    brand: hue,
    paper: hue,
    ink: hue,
    muted: hue,
    good: hue,
    bad: hue,
    font: z.enum(["系统", "苹方", "宋体", "等宽"]),
    latin: z.enum(["系统", "Helvetica", "Georgia", "Menlo"]),
    size: num(13, 20),
    weight: num(400, 700),
    leading: num(130, 200),
    step: num(3, 10),
    padding: num(12, 66),
    radius: num(0, 28),
    stroke: num(0, 3),
    shadow: num(0, 3),
    icon: num(14, 24),
    line: num(1, 3),
    icons: z.enum(["原图标", "线性", "圆角线性"]),
    ms: num(0, 480),
    curve: z.enum(["平滑", "利落", "弹性"]),
    strength: num(0, 5),
    variant: z.enum(["柔和", "描边", "实心"]),
    width: num(1024, 1920),
    columns: num(1, 3),
  })
  .strict();
export type Theme = z.infer<typeof theme>;
export const starter: Theme = {
  name: "石墨蓝",
  brand: "#3251ad",
  paper: "#ffffff",
  ink: "#202838",
  muted: "#50596d",
  good: "#126b4b",
  bad: "#aa3029",
  font: "系统",
  latin: "系统",
  size: 16,
  weight: 500,
  leading: 155,
  step: 5,
  padding: 32,
  radius: 10,
  stroke: 1,
  shadow: 1,
  icon: 18,
  line: 2,
  icons: "原图标",
  ms: 180,
  curve: "利落",
  strength: 2,
  variant: "柔和",
  width: 1560,
  columns: 2,
};
export const themePresets: Theme[] = [
  starter,
  {
    ...starter,
    name: "青瓷 · 阅读",
    brand: "#116457",
    ink: "#1c3531",
    muted: "#435d57",
    font: "宋体",
    latin: "Georgia",
    size: 17,
    step: 7,
    padding: 42,
    radius: 5,
    shadow: 0,
    curve: "平滑",
    ms: 220,
    variant: "描边",
    columns: 1,
    width: 1440,
  },
  {
    ...starter,
    name: "莓紫 · 紧凑",
    brand: "#733661",
    paper: "#fffcff",
    ink: "#352536",
    font: "苹方",
    size: 14,
    weight: 600,
    step: 4,
    padding: 24,
    radius: 16,
    shadow: 2,
    ms: 140,
    strength: 3,
    curve: "弹性",
    variant: "实心",
    width: 1640,
    columns: 3,
  },
];
export const opinion = z.enum(["采纳", "放弃", "失败"]);
export type Feedback = {
  id: string;
  time: string;
  kind: z.infer<typeof opinion>;
  reason: string;
  route: string;
  version?: string;
  label: string;
  refs: string[];
  rules: string[];
  run?: string;
  auto?: boolean;
  enabled: boolean;
};
export type MotionTrace = {
  ticks: number;
  slow: number;
  worst: number;
  jumps: number;
  hidden: number;
  interrupts: number;
  shifts: number;
  pointer?: {
    at: number;
    step: "down" | "move" | "up" | "cancel";
    x: number;
    y: number;
  }[];
  events: { at: number; kind: string }[];
};
export type Sample = { at: number; change: number; x: number; y: number };
export type Clip = {
  target?: string;
  id: string;
  title: string;
  kind: "网页" | "截图" | "视频" | "录制";
  width: number;
  height: number;
  palette: string[];
  frames: Sample[];
  trace?: MotionTrace;
  source?: string;
  limited: boolean;
  created: string;
  notes: { id: string; index: number; body: string }[];
  route?: string;
  version?: string;
  insight?: Insight;
};
export type Insight = {
  observed: string;
  inferred: string;
  steps: string;
  risks: string;
  refs: string[];
  rules: string[];
  tokens: number;
  intent: string;
  mode: string;
  target: string;
  range: [number, number];
  thread: string;
};
export const modes = ["复刻", "优化", "补动效"] as const;
export type StudioData = {
  themes: Theme[];
  activeTheme?: string;
  feedback: Feedback[];
  clips: Clip[];
  clip?: string;
  preview?: string;
  busy?: string;
  previewTheme?: Theme;
  routes: string[];
  documents?: Record<string, string>;
  draft?: string;
  lastExport?: string;
};
export const freshStudio = (): StudioData => ({
  themes: [],
  clips: [],
  feedback: [],
  routes: [],
});
const segment = {
  id,
  start: num(0, 360),
  end: num(0, 360),
  intent: note,
  mode: z.enum(modes),
};
export const studioAction = z.discriminatedUnion("op", [
  z
    .object({
      op: z.enum(["reset", "shot", "start", "finish", "cancelAnalysis"]),
    })
    .strict(),
  z
    .object({
      op: z.enum(["saveTheme", "tokens", "export", "publish", "docs"]),
      value: theme,
    })
    .strict(),
  z
    .object({
      op: z.literal("preview"),
      value: theme,
      route: z.string().max(260),
    })
    .strict(),
  z
    .object({
      op: z.literal("file"),
      file: z.string().min(1).max(2048),
      offset: num(0, 7200),
    })
    .strict(),
  z
    .object({ op: z.literal("site"), url: z.string().trim().min(1).max(400) })
    .strict(),
  z.object({ op: z.literal("analyze"), ...segment }).strict(),
  z
    .object({
      op: z.literal("create"),
      ...segment,
      ref: z.string().min(1).max(180),
      rules: z.array(z.string().max(180)).max(6),
      model: z.string().max(90),
    })
    .strict(),
  z
    .object({
      op: z.literal("feedback"),
      version: id,
      kind: opinion,
      reason: note,
    })
    .strict(),
  z.object({ op: z.literal("edit"), id, reason: note, kind: opinion }).strict(),
  z
    .object({
      op: z.enum(["dropFeedback", "enable", "clip", "forgetClip"]),
      id,
    })
    .strict(),
  z
    .object({ op: z.literal("comment"), id, index: num(0, 360), body: note })
    .strict(),
  z.object({ op: z.literal("removeNote"), id, note: id }).strict(),
]);
export type StudioAction = z.infer<typeof studioAction>;
export const swatches = [
  "brand",
  "paper",
  "ink",
  "muted",
  "good",
  "bad",
] as const;
export function contrast(a: string, b: string) {
  const lum = (s: string) =>
    [1, 3, 5]
      .map((i) => parseInt(s.slice(i, i + 2), 16) / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
  const c = lum(a),
    d = lum(b);
  return (Math.max(c, d) + 0.05) / (Math.min(c, d) + 0.05);
}
export function themeCSS(t: Theme) {
  const latin = t.latin === "系统" ? "system-ui" : t.latin;
  const cn = {
    苹方: "PingFang SC",
    宋体: "Songti SC",
    等宽: "Menlo",
    系统: "sans-serif",
  }[t.font];
  const timing = {
    平滑: "ease-in-out",
    利落: "cubic-bezier(.2,.7,.2,1)",
    弹性: "cubic-bezier(.23,1.28,.42,1)",
  }[t.curve];
  const solid = t.variant === "实心";
  const on =
    contrast(t.brand, "#ffffff") > contrast(t.brand, "#000000")
      ? "white"
      : "black";
  return [
    ":root {",
    ...swatches.map((k) => "  --uil-" + k + ": " + t[k] + ";"),
    "  --uil-font: " + latin + ", " + cn + ", sans-serif;",
    ...Object.entries({
      size: t.size + "px",
      weight: t.weight,
      leading: t.leading / 100,
      step: t.step + "px",
      gutter: t.padding + "px",
      radius: t.radius + "px",
      border: t.stroke + "px",
      shadow: t.shadow
        ? "0 " +
          t.shadow * 2 +
          "px " +
          t.shadow * 7 +
          "px rgb(14 23 42 / " +
          t.shadow * 0.065 +
          ")"
        : "none",
      icon: t.icon + "px",
      line: t.line,
      time: t.ms + "ms",
      ease: timing,
      feedback: t.strength + "px",
      max: t.width + "px",
      columns: t.columns,
    }).map(([k, v]) => "  --uil-" + k + ": " + v + ";"),
    "}",
    "html body { color:var(--uil-ink); background-color:var(--uil-paper); font:var(--uil-size)/var(--uil-leading) var(--uil-font) }",
    "body :is(main,article,[role=main]) { max-width:var(--uil-max) }",
    "body main:not([class*='main-']) { padding-inline:var(--uil-gutter) }",
    "body :is(h1,h2,h3) { font-weight:var(--uil-weight); color:var(--uil-ink) }",
    "body :is(a[href],button:focus-visible) { text-underline-offset:var(--uil-step); outline-color:var(--uil-brand) }",
    "body :is(main,footer,article) a[href]:not([role=button]) { color:var(--uil-brand) }",
    "body :is(button,input,textarea,select,dialog,[role=dialog],[role=button],[class~='card'],[class$='-card']) { border-radius:var(--uil-radius); border-width:var(--uil-border) }",
    "body :is(dialog,[role=dialog],[class~='card'],[class$='-card']) { box-shadow:var(--uil-shadow) }",
    "body :is(input,textarea,select) { caret-color:var(--uil-brand); border-color:var(--uil-muted) }",
    "body :is(button[type=submit],button[aria-pressed=true],[role=tab][aria-selected=true],button.primary) { font-weight:var(--uil-weight);color:" +
      (solid ? on : "var(--uil-brand)") +
      ";background:" +
      (solid
        ? "var(--uil-brand)"
        : t.variant === "描边"
          ? "var(--uil-paper)"
          : "color-mix(in srgb,var(--uil-brand) 6%,var(--uil-paper))") +
      ";border-color:var(--uil-brand) }",
    "body [aria-invalid=true],body [role=alert]{ border-color:var(--uil-bad) } body [data-state=success]{ color:var(--uil-good) }",
    t.icons === "原图标"
      ? ""
      : "body :is(button,a,[role=button]) svg[stroke] { width:var(--uil-icon);height:var(--uil-icon);stroke-width:var(--uil-line);stroke-linecap:" +
        (t.icons === "线性" ? "butt" : "round") +
        " }",
    "@media (min-width: 1180px) { body main :is(section,div):has(>article:nth-of-type(4)) { display:grid;grid-template-columns:repeat(var(--uil-columns),minmax(0,1fr));gap:calc(var(--uil-step)*3) } body main :is(section,div):has(>article:nth-of-type(4)) >article { display:flex;align-items:flex-start;flex-direction:column;justify-content:space-between;overflow-wrap:anywhere;padding:calc(3 * var(--uil-step));min-width:0;border-radius:var(--uil-radius);box-shadow:var(--uil-shadow) } }",
    "@media (prefers-reduced-motion:no-preference) { body :is(button,a[role=button]) { transition: translate var(--uil-time) var(--uil-ease), background-color var(--uil-time) var(--uil-ease) } body button:not(:disabled):active {translate:0 var(--uil-feedback)} }",
    "@media (prefers-reduced-motion: reduce) { :root { --uil-time:0ms;--uil-feedback:0px } }",
  ].join("\n");
}

/** Color relationships come from the active project theme. Only present palettes
 * that pass the same text contrast guard as a manually edited theme. */
export function drawThemes(seed: Theme) {
  const [offset, variation] = crypto.getRandomValues(new Uint16Array(2));
  const hue = (offset ?? 0) % 360;
  return themePresets.map((preset, index) => {
    const angle = ((hue + index * 128) * Math.PI) / 180;
    const color = (light: number, spread: number) =>
      "#" +
      [0, 2, 4]
        .map((p) =>
          Math.min(
            255,
            Math.max(
              0,
              Math.round(light + spread * Math.cos(angle + (p * Math.PI) / 3)),
            ),
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    const draft = {
      ...preset,
      brand: color(78, 44),
      muted: color(81, 13),
      ink: color(36, 12),
      paper: color(251, 3),
      radius: Math.min(26, preset.radius + ((variation ?? 0) % 6)),
      ms: preset.ms + ((variation ?? 0) % 5) * 10,
      icons: seed.icons,
      icon: seed.icon,
      line: seed.line,
    };
    const label = ["秩序", "阅读", "紧凑"][index]!;
    draft.name = label + " · " + draft.brand.slice(1, 5).toUpperCase();
    return draft;
  });
}
