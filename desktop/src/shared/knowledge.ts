import { z } from "zod";
import type { Target } from "./contracts";
export const kinds = [
  "规则",
  "动效",
  "配方",
  "组件",
  "上游",
  "规范",
  "Skills",
] as const;
export type Kind = (typeof kinds)[number];
export type Item = { id: string; title: string; kind: Kind; summary: string };
export type Hit = Item & { reason: string; score?: number };
export type Entry = Item & {
  sections: { title: string; text: string }[];
  links: (Item & { reason: string })[];
  demo?: boolean;
  film?: string;
  code?: string;
  prompt?: string;
  unavailable?: string;
  block?: string;
  fit?: import("./scan").Match;
};
export type Lookup = {
  total: number;
  hits: Hit[];
  mode: string;
  ready: boolean;
};
export type Assessment = {
  analysis?: import("./scan").Analysis;
  facts: string[];
  recommended: { id: string; why: string }[];
  excluded: { id: string; why: string }[];
  checks: string[];
  unknown: string[];
};
export type Decision = Assessment & {
  guide?: { id: string; hash: string; files: string[] };
  key: string;
  goal: string;
  chosen: string[];
  rules: string[];
  resources: string[];
  permissions: string[];
  skillRuns: string[];
  hash: string;
  trigger: string;
};
export type HistoryNote = { date: string; label: string; detail: string };
export type DecisionRecord = {
  id: string;
  title: string;
  decision: Decision;
  events: HistoryNote[];
  status: string;
};
export type Advice = {
  id: string;
  scope: string;
  proposal: string;
  reason: string;
  avoid: string;
  verify: string;
  thread: string;
  turn: string;
  model: string;
  tokens: number;
};
const key = z.string().min(1).max(220);
export const researchSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("search"),
    query: z.string().max(150),
    kind: z.enum(kinds).optional(),
    limit: z.number().int().min(1).max(1600),
  }),
  z.object({ op: z.literal("read"), id: key }),
  z.object({ op: z.literal("assess") }),
  z.object({ op: z.literal("scan"), refresh: z.boolean().optional() }).strict(),
  z.object({ op: z.literal("run"), id: key }),
  z.object({ op: z.literal("cancel") }),
  z.object({ op: z.literal("attach"), id: key }),
  z.object({ op: z.literal("record"), id: key }),
  z.object({
    op: z.literal("reason"),
    id: key,
    judgement: z.enum(["保留原版", "退回", "采纳"]),
    reason: z.string().trim().min(2).max(500),
  }),
]);
export type Research = z.infer<typeof researchSchema>;
export type ResearchResult = {
  search: Lookup;
  read: Entry;
  assess: Assessment;
  scan: import("./scan").ScanView;
  run: Advice;
  cancel: void;
  attach: string;
  record: DecisionRecord;
  reason: DecisionRecord;
};
export type ResearchBridge = <T extends Research>(
  cmd: T,
) => Promise<ResearchResult[T["op"]]>;
export function exclusive(t: Target) {
  return (
    (t.groupKind === "segments" || t.role === "methods") &&
    t.controls.buttons >= 2 &&
    !t.controls.links &&
    !t.controls.inputs &&
    t.pressed === 1
  );
}
