import { z } from "zod";
import type { Target } from "./contracts";
export const rectangle = z
  .object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    width: z.number().positive().max(1),
    height: z.number().positive().max(1),
  })
  .strict();
export type Rectangle = z.infer<typeof rectangle>;
const id = z.string().uuid();
const selector = z.string().min(1).max(320);
export const designAction = z.discriminatedUnion("op", [
  z
    .object({
      op: z.enum([
        "page",
        "frame",
        "cancelFrame",
        "component",
        "localPart",
        "root",
        "previous",
      ]),
    })
    .strict(),
  z.object({ op: z.literal("region"), rect: rectangle }).strict(),
  z.object({ op: z.literal("locate"), selector }).strict(),
  z.object({ op: z.literal("toggle"), selector }).strict(),
  z.object({ op: z.enum(["restore", "star", "alignVersion"]), id }).strict(),
  z
    .object({
      op: z.literal("rename"),
      id,
      name: z.string().trim().min(1).max(54),
    })
    .strict(),
  z
    .object({
      op: z.literal("draw"),
      amount: z.number().int().min(0).max(100),
      count: z.number().int().min(1).max(3),
      engine: z.enum(["local", "codex"]),
      intent: z.string().max(600),
      model: z.string().max(90),
      effort: z.string().max(24),
    })
    .strict(),
  z
    .object({
      op: z.literal("mix"),
      sources: z.array(z.object({ id, selector }).strict()).min(1).max(16),
    })
    .strict(),
]);
export type DesignAction = z.infer<typeof designAction>;
export type RangeType = "page" | "region" | "component";
export type Area = {
  selector: string;
  kind: string;
  tag: string;
  children: string[];
  display: string;
  rect: Rectangle;
  parent: string;
  surface: string;
  ink: string;
  radius: number;
  size: number;
  gap: number;
  inset: number;
  split: boolean;
  fragile?: boolean;
  rank: number;
};
export type ScopeSelection = {
  kind: RangeType;
  zones: Area[];
  enabled: string[];
};
export type DesignPart = {
  selector: string;
  name: string;
  role?: string;
  from: string;
  kind: "interaction" | "style";
  revision: string;
};
export type Version = {
  hasDecision?: boolean;
  id: string;
  parent: string | null;
  name: string;
  created: string;
  scope: RangeType | "mix";
  engine: string;
  summary: string;
  amount?: number;
  intent: string;
  star: boolean;
  thumbnail?: string;
  parts: DesignPart[];
  protected: string[];
  properties: string[];
  baseline: string;
  available: boolean;
  files: string[];
  reason?: string;
  feedback?: number;
  sourceKey?: string;
  portable: boolean;
};
export type LayoutPlan = {
  kind: RangeType;
  amount: number;
  zones: Area[];
  engine: "local" | "codex";
};
export const recipeSchema = z.object({
  from: id,
  role: z.string().max(40).optional(),
  selector,
  scope: z.string().regex(/^u[0-9a-f]{10}$/),
  tune: z.boolean(),
  revision: z.string().regex(/^[0-9a-f]{20}$/),
  refs: z.array(z.string()),
  methods: z.array(z.string()).optional(),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  proposal: z
    .object({
      css: z.string().max(22000),
      name: z.string(),
      summary: z.string(),
      jsx: z.string().optional(),
      helpers: z.string().optional(),
    })
    .strict(),
});
export type Recipe = z.infer<typeof recipeSchema>;
export type Assembly = {
  sources: { id: string; selector: string }[];
  parts: { target: Target; recipe: Recipe }[];
};
export const band = (amount: number) =>
  amount === 0
    ? "保持父版"
    : amount <= 33
      ? "细节微调"
      : amount <= 66
        ? "局部变化"
        : "布局重组";
