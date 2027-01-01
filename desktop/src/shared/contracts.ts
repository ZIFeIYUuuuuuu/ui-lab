import { freshStudio, studioAction, type StudioData } from "./studio";
import { designAction, type Version, type ScopeSelection } from "./designs";
import { notesAction, type Board } from "./notes";
import { z } from "zod";

export type Project = {
  id: string;
  name: string;
  dir: string;
  route: string;
  framework: "Next.js" | "Vite";
  repository: string | null;
  branch: string;
  clean: boolean;
};
export type CatalogEntry = {
  id: string;
  name: string;
  en: string;
  category: string;
  license: string;
  summary: string;
  scene: string;
  kind?: string;
  related: string[];
  sourceOnly?: boolean;
  demo?: string;
};
export type CodexModel = {
  image?: boolean;
  id: string;
  name: string;
  default: boolean;
  effort: string;
  levels: string[];
};
export type RemoteProject = { id: string; name: string; roots: string[] };
export type Connection = {
  phase: "offline" | "connecting" | "online" | "login" | "error";
  message: string;
  account: string | null;
  projects: RemoteProject[];
  models: CodexModel[];
};
export type Bounds = { x: number; y: number; width: number; height: number };
export type Target = {
  observed?: import("./scan").Observed;
  meaning?: import("./scan").Meaning;
  parentPath?: string;
  selector: string;
  role: string;
  label: string;
  tag: string;
  pressed?: number;
  groupKind?: string;
  motionSlot?: string;
  parts: Record<string, string>;
  bounds: Bounds;
  parentGroups: { selector: string; role: string; groupKind?: string }[];
  computed: {
    color: string;
    background: string;
    spacing?: string;
    duration?: string;
    font: string;
    weight: string;
    radius: string;
    padding: string;
    display: string;
    gap: string;
  };
  controls: { buttons: number; inputs: number; links: number };
  inside: string[];
  ancestors: string[];
  auth?: boolean;
};
export type Mode = "no-preference" | "reduce";
export type ThemeMode = "system" | "light" | "dark";
export type AuditSummary = {
  width?: number;
  height?: number;
  tested: number;
  unknown: number;
  min: number | null;
  issues: string[];
  mode: Mode;
};
export type Track = "source" | "quick";
export type Card = {
  decision?: import("./knowledge").Decision;
  versionId?: string;
  id: string;
  name: string;
  track: Track;
  ref: string;
  summary: string;
  tree?: string;
  manifest?: string;
  audit: AuditSummary[];
  stage:
    | "starting"
    | "writing"
    | "checking"
    | "ready"
    | "blocked"
    | "error"
    | "cancelled";
  reason?: string;
  thread?: string;
};
export type HistoryRow = {
  version?: string;
  id: string;
  at: string;
  type: "commit" | "undo";
  name: string;
  files: number;
  canUndo: boolean;
};
export type Task = {
  id: string;
  started: number;
  ended?: number;
  phase: string;
  tokens: number;
  logs: string[];
  status: "running" | "cancelled" | "error" | "complete";
  count: number;
  done: number;
  retryable: boolean;
};
export type Review = {
  id: string;
  candidate: string;
  files: { path: string; diff: string; before: string; after: string }[];
  stage: "prepared" | "verifying" | "verified" | "blocked";
  checks: AuditSummary[];
  error?: string;
};
export type Method = {
  id: string;
  title: string;
  rule: string;
  summary: string;
  explain: string;
  scene: string;
  pitfall: string;
  demo?: string;
  compare?: string;
  types: string[];
};
export type Finding = {
  selector: string;
  label: string;
  evidence: string;
  problem: string;
  suggestion: string;
  avoid: string;
  methods: string[];
  refs: string[];
};
export const adjustments = z
  .object({
    radius: z.number().int().min(0).max(48).optional(),
    size: z.number().int().min(10).max(54).optional(),
    spacing: z.number().min(-1).max(8).optional(),
    padding: z.number().int().min(0).max(36).optional(),
    gap: z.number().int().min(0).max(48).optional(),
    color: z
      .string()
      .regex(/^#[a-f0-9]{6}$/i)
      .optional(),
    background: z
      .string()
      .regex(/^#[a-f0-9]{6}$/i)
      .optional(),
    duration: z.number().int().min(0).max(800).optional(),
    stiffness: z.number().int().min(80).max(480).optional(),
    damping: z.number().int().min(8).max(40).optional(),
    mass: z.number().min(0.5).max(2).optional(),
    easing: z
      .enum(["linear", "ease-in-out", "ease-out", "ease-in", "spring"])
      .optional(),
  })
  .strict();
export type Adjustments = z.infer<typeof adjustments>;
export type State = {
  pages: string[];
  appliedVersion?: string;
  appliedCount: number;
  lastDesign?: string;
  align?: string;
  linkViews: boolean;
  unavailable?: string;

  studio: StudioData;
  versions: Version[];
  scope?: ScopeSelection;
  framing: boolean;
  parentView?: string | null;
  board?: Board;
  feedbackCount?: number;
  pendingNotes?: number;
  reviewItems?: {
    id: string;
    no: number;
    body: string;
    target: string;
    purpose: string;
    done: boolean;
    expect?: string;
    action?: string;
    at?: number;
  }[];
  diagnosis: {
    running: boolean;
    rows: Finding[];
    thread?: string;
    tokens: number;
    error?: string;
  } | null;
  methods: string[];
  advice: string;
  adjustments: Adjustments;
  connection: Connection;
  projects: Project[];
  active: string | null;
  server: "offline" | "starting" | "ready" | "error";
  url: string | null;
  viewport: number;
  compare: boolean;
  compareId: string;
  motion: Mode;
  picking: boolean;
  target: Target | null;
  references: string[];
  locks: Target[];
  properties: string[];
  compatible: string[];
  restrictions?: Record<string, string>;
  saved: { name: string; track: Track; created: string } | null;
  track: Track;
  cards: Card[];
  current: string;
  demo: string | null;
  steps: string[];
  kept: string | null;
  metrics: AuditSummary | null;
  task: Task | null;
  history: HistoryRow[];
  review: Review | null;
  recording: boolean;
  notice: {
    level: "info" | "error" | "success";
    message: string;
    path?: string;
  } | null;
};
export type Bootstrap = {
  state: State;
  catalog: CatalogEntry[];
  knowledge: number;
  methods: Method[];
};
const id = z.string().min(1).max(180);
const route = z
  .string()
  .regex(/^\/(?!\/)[a-zA-Z0-9_.\/-]*(?:#\/[a-zA-Z0-9_.\/-]*)?$/)
  .max(260);
const integer = z.number().int().min(0).max(32768);
const simple = z.enum([
  "reconnect",
  "directory",
  "reload",
  "stop",
  "pick",
  "escape",
  "endDemo",
  "clearTarget",
  "locateTarget",
  "compare",
  "align",
  "linkViews",
  "goBack",
  "goForward",
  "pin",
  "reopen",
  "lock",
  "screenshot",
  "record",
  "dismiss",
  "cancel",
  "retry",
  "prepare",
  "verify",
  "undo",
  "refresh",
  "diagnose",
  "stopDiagnosis",
  "resetAdjustments",
  "saveAdjustments",
]);
export const commandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("studio"), action: studioAction }).strict(),
  z.object({ type: z.literal("route"), route }).strict(),
  z.object({ type: simple }).strict(),
  z.object({ type: z.literal("design"), action: designAction }).strict(),
  z.object({ type: z.literal("notes"), action: notesAction }).strict(),
  z.object({ type: z.literal("finding"), index: integer }).strict(),
  z.object({ type: z.literal("adjust"), values: adjustments }).strict(),
  z
    .object({
      type: z.literal("bounds"),
      x: integer,
      y: integer,
      width: integer,
      height: integer,
    })
    .strict(),
  z.object({ type: z.literal("mount"), id, route: route.optional() }).strict(),
  z.object({ type: z.literal("discover"), id, index: integer }).strict(),
  z
    .object({
      type: z.literal("viewport"),
      width: z.union([
        z.literal(0),
        z.literal(1280),
        z.literal(1440),
        z.literal(1920),
      ]),
    })
    .strict(),
  z
    .object({
      type: z.literal("motion"),
      mode: z.enum(["no-preference", "reduce"]),
    })
    .strict(),
  z
    .object({
      type: z.literal("theme"),
      theme: z.enum(["system", "light", "dark"]),
    })
    .strict(),
  z
    .object({
      type: z.literal("overlay"),
      open: z.boolean(),
    })
    .strict(),
  z
    .object({
      type: z.enum([
        "demo",
        "method",
        "reference",
        "unlock",
        "select",
        "parent",
        "compareTo",
      ]),
      id: z.string().min(1).max(320),
    })
    .strict(),
  z
    .object({ type: z.literal("track"), track: z.enum(["quick", "source"]) })
    .strict(),
  z
    .object({
      type: z.literal("property"),
      property: z.enum(["layout", "type", "color", "radius", "crop", "motion"]),
    })
    .strict(),
  z
    .object({
      type: z.literal("flip"),
      step: z.union([z.literal(-1), z.literal(1)]),
    })
    .strict(),
  z
    .object({
      type: z.literal("generate"),
      tune: z.boolean().optional(),
      count: z.number().int().min(1).max(3),
      model: z.string().max(90),
      effort: z.string().max(24),
      intent: z.string().max(600),
    })
    .strict(),
  z
    .object({ type: z.literal("commit"), id, confirmed: z.literal(true) })
    .strict(),
  z
    .object({
      type: z.literal("copy"),
      kind: z.enum(["handoff", "manifest", "tree", "evidence"]),
    })
    .strict(),
]);
export type Command = z.infer<typeof commandSchema>;
export type Bridge = import("./quality").QualityBridge & {
  research: import("./knowledge").ResearchBridge;
  pathOf: (file: File) => string;
  frame: (id: string, index: number) => Promise<string>;
  gallery: () => Promise<string>;
  start: () => Promise<Bootstrap>;
  send: (command: Command) => Promise<void>;
  listen: (callback: (state: State) => void) => () => void;
  onPalette: (callback: () => void) => () => void;
};
export const emptyState = (): State => ({
  pages: [],
  appliedCount: 0,
  linkViews: true,
  studio: freshStudio(),
  connection: {
    phase: "offline",
    message: "尚未连接",
    projects: [],
    account: null,
    models: [],
  },
  projects: [],
  active: null,
  server: "offline",
  url: null,
  versions: [],
  framing: false,
  viewport: 1440,
  compare: false,
  compareId: "original",
  motion: "no-preference",
  picking: false,
  target: null,
  diagnosis: null,
  methods: [],
  advice: "",
  adjustments: {},
  references: [],
  locks: [],
  properties: [],
  compatible: [],
  saved: null,
  track: "source",
  cards: [],
  current: "original",
  demo: null,
  steps: [],
  kept: null,
  metrics: null,
  task: null,
  history: [],
  review: null,
  recording: false,
  notice: null,
});
