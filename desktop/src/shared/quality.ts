import { z } from "zod";
import type { AuditSummary } from "./contracts";
const note = z.string().trim().max(360);
export const briefSchema = z
  .object({
    task: note.min(4),
    audience: note,
    anchor: note,
    direction: note.min(4),
    preserve: note,
    interaction: note,
    range: z.enum(["page", "component"]),
    budget: z.number().int().min(1).max(5),
    amount: z.number().int().min(1).max(100),
    model: z.string().max(96),
    effort: z.string().max(24),
  })
  .strict();
export type VisualBrief = z.infer<typeof briefSchema>;
export const newBrief = (): VisualBrief => ({
  task: "",
  audience: "",
  anchor: "",
  direction: "",
  preserve: "保留项目品牌、现有文案、控件事件和业务结构",
  interaction: "保留鼠标、键盘、清晰焦点及减弱动态下的反馈",
  range: "page",
  budget: 3,
  amount: 55,
  model: "",
  effort: "low",
});
export type EvidenceFrame = {
  id: string;
  title: string;
  width: number;
  height: number;
  mode: "no-preference" | "reduce";
  image: string;
  hash: string;
};
export type BrowserFacts = {
  width: number;
  height: number;
  scrollHeight: number;
  overflow: number;
  masked: number;
  interactive: number;
  focused: boolean;
  broken: number;
  errors: number;
  blockedWrites: number;
  ms: number;
  scheme: string;
  route: string;
  signature: string;
};
export type Zone = {
  key: string;
  selector: string;
  kind: string;
  rect: { x: number; y: number; width: number; height: number };
  tag: string;
};
export type Finding = {
  priority: "P0" | "P1" | "P2";
  frame: string;
  area: string;
  region: string;
  issue: string;
  impact: string;
  change: string;
  verify: string;
};
export type Verdict =
  "KEEP" | "IMPROVE" | "REWORK" | "BLOCKED" | "INSUFFICIENT_EVIDENCE";
export type GateVerdict = "PASS" | "FAIL" | "UNKNOWN" | "N/A";
export type Critique = {
  verdict: Verdict;
  summary: string;
  preserve: string[];
  issues: Finding[];
  gaps: string[];
  progress: "initial" | "better" | "flat" | "regressed";
  previous: {
    index: number;
    status: "fixed" | "partial" | "open";
    evidence: string;
  }[];
  gates: {
    business: GateVerdict;
    keyboard: GateVerdict;
    motion: GateVerdict;
    responsive: GateVerdict;
    runtime: GateVerdict;
  };
  thread: string;
  turn: string;
  model: string;
  tokens: number;
  guide: string;
  inputs: string[];
  reviewed: string;
};
export type FrameSet = {
  id: string;
  version: string;
  baseline: string;
  route: string;
  created: string;
  scope: Zone[];
  frames: EvidenceFrame[];
  facts: BrowserFacts[];
  warnings: string[];
  critique?: Critique;
  checks?: AuditSummary[];
  generation?: {
    version: string;
    parent?: string;
    task: string;
    thread: string;
    turn: string;
    model: string;
    tokens: number;
  };
  notes?: { index: number; no: number }[];
  rejected?: boolean;
};
export type LoopRun = {
  id: string;
  project: string;
  route: string;
  branch: string;
  revision: string;
  brief: VisualBrief;
  briefId: string;
  created: string;
  rounds: FrameSet[];
  end?: string;
  stop?: string;
  reason?: string;
  attempts: number;
  restore?: string;
  selected: string;
  approval: "未人工确认";
  browser: string;
};
export type McpInfo = {
  active: boolean;
  config?: { command: string; args: string[] };
  project?: string;
  route?: string;
  snapshot?: string;
  selection?: string;
  source: boolean;
  connections: number;
  calls: { tool: string; ok: boolean; at: string; code: string }[];
  tools: string[];
};
export type QualityState = {
  canReview: boolean;
  busy: boolean;
  status: string;
  error?: string;
  run?: LoopRun;
  history: {
    id: string;
    created: string;
    task: string;
    count: number;
    stop?: string;
  }[];
  tokens: number;
  controller: string;
  brief: VisualBrief;
  mcp: McpInfo;
};
const id = z.string().uuid();
export const qualitySchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("status") }).strict(),
  z.object({ op: z.literal("save"), brief: briefSchema }).strict(),
  z.object({ op: z.literal("capture"), brief: briefSchema }).strict(),
  z
    .object({
      op: z.literal("review"),
      run: id,
      auto: z.boolean(),
      consent: z.literal(true),
    })
    .strict(),
  z.object({ op: z.literal("stop") }).strict(),
  z
    .object({
      op: z.literal("focusFix"),
      run: id,
      round: id,
      issue: z.number().int().min(0).max(2),
    })
    .strict(),
  z.object({ op: z.literal("open"), run: id }).strict(),
  z
    .object({
      op: z.literal("sendToNotes"),
      run: id,
      round: id,
      issues: z.array(z.number().int().min(0).max(2)).min(1).max(3),
    })
    .strict(),
  z.object({ op: z.literal("export"), run: id }).strict(),
  z.object({ op: z.literal("enable"), source: z.boolean() }).strict(),
  z.object({ op: z.literal("disable") }).strict(),
  z
    .object({ op: z.literal("copy"), format: z.enum(["toml", "json"]) })
    .strict(),
]);
export type QualityAction = z.infer<typeof qualitySchema>;
export type QualityBridge = {
  quality: (command: QualityAction) => Promise<QualityState>;
  still: (run: string, round: string, id: string) => Promise<string>;
};
