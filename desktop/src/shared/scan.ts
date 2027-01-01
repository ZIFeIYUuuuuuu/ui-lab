export type Family =
  | "按钮"
  | "标签页"
  | "分段选择"
  | "工具栏"
  | "对话框"
  | "抽屉"
  | "卡片"
  | "列表"
  | "文本"
  | "链接"
  | "表单"
  | "导航"
  | "其他";
export type Confidence = "高" | "中" | "低";
export type Origin = { file: string; line: number; digest: string };
export type Prop = {
  name: string;
  required: boolean | null;
  type: string;
  options: string[];
};
export type Usage = {
  file: string;
  line: number;
  caller: string;
  routes: string[];
};
export type Definition = Origin & {
  id: string;
  name: string;
  family: Family;
  props: Prop[];
  events: string[];
  states: string[];
  slots: string[];
  imports: string[];
  usages: Usage[];
  routes: string[];
  exported: boolean;
};
export type Token = Origin & {
  name: string;
  category: string;
  value: string;
  theme: string;
  uses: number;
};
export type StyleSite = Origin & {
  anchor: string;
  property: string;
  value: string;
  alias?: string;
};
export type RouteEntry = Origin & {
  route: string;
  source: "页面文件" | "路由声明" | "哈希路径" | "入口文件";
  inferred: boolean;
};
export type NodeSite = Origin & {
  path: { tag: string; keys: string[]; nth: number }[];
  owner: string;
  tag: string;
  role: string;
  keys: string[];
  ancestors: string[];
  family: Family;
  states: string[];
  events: string[];
  slots: string[];
  binding?: string;
  consumers: string[];
  repeated: boolean;
  action: boolean;
};
export type FileLink = { from: string; to: string };
export type ScanInfo = {
  schema: 1;
  key: string;
  project: string;
  revision: string;
  scannedAt: string;
  framework: string;
  language: string[];
  styling: string[];
  providers: string[];
  tools: string[];
  dependencies: { name: string; version: string; kind: string }[];
  routes: RouteEntry[];
  definitions: Definition[];
  tokens: Token[];
  files: number;
  eligible: number;
  ignored: number;
  bytes: number;
  warnings: string[];
  limitations: string[];
  links: FileLink[];
  coverage: "已完成" | "部分完成";
};
export type Snapshot = ScanInfo & {
  elements: NodeSite[];
  styles: StyleSite[];
  hashes: Record<string, string>;
};
export type Observed = {
  role: string;
  buttons: number;
  marked: number;
  selected: number;
  disabled: number;
  focusable: number;
  controls: number;
  links: number;
  multiselect: boolean;
  wraps: boolean;
  overflow: boolean;
  modal: boolean;
  trigger: boolean;
  editable: boolean;
  insideLink: boolean;
  nested: boolean;
  activeSlots: string[];
  events: { click: number; keyboard: number; drag: number; changes: number };
  reduced: boolean;
  classes: string[];
};
export type Drift = {
  name: string;
  current: string;
  token?: string;
  reason: string;
  source?: string;
};
export type Meaning = {
  family: Family;
  confidence: Confidence;
  definition?: Origin & { owner: string };
  alternatives: { file: string; line: number; owner: string }[];
  scanKey: string;
  revision: string;
  route: string;
  routes: string[];
  shared: boolean;
  usages: Usage[];
  props: Prop[];
  slots: string[];
  events: string[];
  states: string[];
  bindings: string[];
  imports: string[];
  evidence: string[];
  inferences: string[];
  unknown: string[];
  tokens: Drift[];
  repeated: boolean;
  technologies: string[];
  facts: string[];
};
export type Verdict = "通过" | "不通过" | "未知" | "不适用";
export type Gate = { area: string; status: Verdict; detail: string };
export type Match = {
  id: string;
  verdict: Verdict;
  gates: Gate[];
  plan: string;
  priority: number;
  checks: string[];
  handlers: string[];
  needs: string[];
};
export type Analysis = {
  meaning: Meaning;
  matches: Match[];
  observed?: Observed;
};
export type ScanView = {
  report: ScanInfo;
  cache: boolean;
  selection?: Analysis;
  context: string;
};
